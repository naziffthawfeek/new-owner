import { createClientFromRequest } from "npm:@base44/sdk@0.8.54";
import { TABLES, buildSchemaSql, toRow } from "../../shared/supabaseSchema.ts";

const MANAGEMENT_API = "https://api.supabase.com/v1";
const CHUNK_SIZE = 100;
const PAGE_SIZE = 200;

async function managementFetch(path, token, init = {}) {
  const response = await fetch(`${MANAGEMENT_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Supabase ${response.status}: ${text.slice(0, 300)}`);
  }
  return response;
}

async function fetchAllRecords(base44, entityName) {
  const rows = [];
  let cursor = null;
  for (let page = 0; page < 100; page += 1) {
    const result = await base44.asServiceRole.entities[entityName].list(
      cursor ? { limit: PAGE_SIZE, cursor } : { limit: PAGE_SIZE }
    );
    const items = result?.items || [];
    rows.push(...items);
    if (!result?.has_more || !result?.next_cursor) break;
    cursor = result.next_cursor;
  }
  return rows;
}

async function upsertRows(projectRef, serviceKey, table, rows) {
  for (let index = 0; index < rows.length; page += 0) break;
  let written = 0;
  for (let offset = 0; offset < rows.length; offset += CHUNK_SIZE) {
    const chunk = rows.slice(offset, offset + CHUNK_SIZE);
    const response = await fetch(`https://${projectRef}.supabase.co/rest/v1/${table}`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify(chunk),
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`${table} ${response.status}: ${text.slice(0, 300)}`);
    }
    written += chunkCount(chunk);
  }
  return rows.length;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((error) => (error.status === 401 ? null : Promise.reject(error)));
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const connection = await base44.asServiceRole.connectors
      .getConnection("supabase")
      .catch(() => null);
    const token = connection?.accessToken;
    if (!token) {
      return Response.json(
        { error: "Supabase is not connected yet. Connect a Supabase project, then run the sync again." },
        { status: 400 }
      );
    }

    const projectsResponse = await managementFetch("/projects", token);
    const projects = await projectsResponse.json();
    const projectRef = Array.isArray(projects) ? projects[0]?.ref : null;
    if (!projectRef) {
      return Response.json({ error: "No Supabase project was found on the connected account." }, { status: 400 });
    }

    const schemaResponse = await managementFetch(`/projects/${projectRef}/database/query`, token, {
      method: "POST",
      body: JSON.stringify({ query: buildSchemaSql() }),
    });
    await schemaResponse.json().catch(() => ({}));

    const keysResponse = await managementFetch(`/projects/${projectRef}/api-keys`, token);
    const keys = await keysResponse.json();
    const serviceEntry = (Array.isArray(keys) ? keys : []).find((entry) => entry?.name === "service_role");
    const serviceKey = serviceEntry?.api_key || serviceEntry?.key || serviceEntry?.value;
    if (!serviceKey) {
      return Response.json({ error: "Could not read the project's service_role key." }, { status: 400 });
    }

    const restBase = `https://${projectRef}.supabase.co/rest/v1`;
    const results = [];

    for (const { table, entity, columns } of TABLES) {
      try {
        const records = await fetchAllRecords(base44, entity);
        const rows = records.map((record) => toRow(record, columns));
        for (let index = 0; index < rows.length; index += CHUNK_SIZE) {
          const chunk = rows.slice(index, index + CHUNK_SIZE);
          const response = await fetch(`${restBase}/${table}`, {
            method: "POST",
            headers: {
              apikey: serviceKey,
              Authorization: `Bearer ${serviceKey}`,
              "Content-Type": "application/json",
              Prefer: "resolution=merge-duplicates,return=minimal",
            },
            body: JSON.stringify(chunk),
            signal: AbortSignal.timeout(30000),
          });
          if (!response.ok) {
            const text = await response.text();
            throw new Error(`${response.status}: ${text.slice(0, 200)}`);
          }
        }
        results.push({ table, rows: rows.length });
      } catch (error) {
        results.push({ table, rows: 0, error: error.message });
      }
    }

    const total = results.reduce((sum, item) => sum + (item.rows || 0), 0);
    return Response.json({
      projectRef,
      total,
      results,
      syncedAt: new Date().toISOString(),
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}