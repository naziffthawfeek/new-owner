param(
    [switch]$Execute,
    [string]$LegacyIdentityMap = ""
)

$ErrorActionPreference = "Stop"
$repo = Split-Path -Parent $PSScriptRoot
$exportDir = Join-Path $repo "01-Base44-Data-Exports"
$reportDir = Join-Path $repo "04-Migration-Reports"
$expectedRef = "jdgykogytlmmatxtspjy"
$canonicalBusinessFile = "BusinessListing_export.csv"

function Convert-NullableBoolean([object]$value) {
    if ($null -eq $value -or [string]::IsNullOrWhiteSpace([string]$value)) { return $null }
    switch ([string]$value.Trim().ToLowerInvariant()) {
        "true" { return $true }
        "false" { return $false }
        "1" { return $true }
        "0" { return $false }
        default { throw "Invalid boolean '$value'" }
    }
}

function Convert-NullableNumber([object]$value) {
    if ($null -eq $value -or [string]::IsNullOrWhiteSpace([string]$value)) { return $null }
    $number = [double]0
    if (-not [double]::TryParse([string]$value, [Globalization.NumberStyles]::Float, [cultureinfo]::InvariantCulture, [ref]$number)) {
        throw "Invalid numeric '$value'"
    }
    if ([double]::IsNaN($number) -or [double]::IsInfinity($number)) {
        throw "Non-finite numeric '$value'"
    }
    return $number
}

function Convert-NullableDate([object]$value) {
    if ($null -eq $value -or [string]::IsNullOrWhiteSpace([string]$value)) { return $null }
    $date = [datetimeoffset]::MinValue
    if (-not [datetimeoffset]::TryParse(
        [string]$value,
        [cultureinfo]::InvariantCulture,
        [Globalization.DateTimeStyles]::AssumeUniversal,
        [ref]$date
    )) {
        throw "Invalid timestamp '$value'"
    }
    return $date.ToUniversalTime().ToString("yyyy-MM-dd'T'HH:mm:ss.fff'Z'")
}

function Convert-NullableDateOnly([object]$value) {
    if ($null -eq $value -or [string]::IsNullOrWhiteSpace([string]$value)) { return $null }
    $date = [datetimeoffset]::MinValue
    if (-not [datetimeoffset]::TryParse([string]$value, [ref]$date)) {
        throw "Invalid date '$value'"
    }
    return $date.ToString("yyyy-MM-dd")
}

function Convert-NullableJson([object]$value) {
    if ($null -eq $value -or [string]::IsNullOrWhiteSpace([string]$value)) { return $null }
    $text = [string]$value
    try {
        $parsed = $text | ConvertFrom-Json
        if ($null -eq $parsed) { return $null }
        return $parsed
    } catch {
        throw "Invalid JSON '$text'"
    }
}

function Add-Failure($manifest, [string]$table, [string]$id, [string]$field, [string]$reason) {
    $manifest.failures += [pscustomobject]@{
        table = $table
        id = $id
        field = $field
        reason = $reason
    }
}

function Get-RowProperty($row, [string]$field) {
    $property = @($row.PSObject.Properties | Where-Object { $_.Name -eq $field } | Select-Object -First 1)
    if ($property.Count -eq 0) { return $null }
    return $property[0].Value
}

function Test-RowProperty($row, [string]$field) {
    return @($row.PSObject.Properties | Where-Object { $_.Name -eq $field }).Count -gt 0
}

if (-not (Test-Path $exportDir)) { throw "Missing export directory: $exportDir" }
if (-not (Test-Path $reportDir)) { New-Item -ItemType Directory -Path $reportDir | Out-Null }

$manifest = [ordered]@{
    startUtc = (Get-Date).ToUniversalTime().ToString("o")
    mode = $(if ($Execute) { "execute-request" } else { "dry-run" })
    projectRef = $expectedRef
    account = "No database mutation was requested or executed"
    entities = @()
    failures = @()
    duplicates = @()
    unresolvedUsers = @()
    skipped = @()
    unsupportedColumns = @()
}

$entityFiles = [ordered]@{
    business_listings = "BusinessListing_export.csv"
    categories = "Category_export.csv"
    inquiries = "Inquiry_export.csv"
    investment_documents = "InvestmentDocument_export.csv"
    investment_opportunities = "InvestmentOpportunity_export.csv"
    investment_inquiries = "InvestmentInquiry_export.csv"
    messages = "Message_export.csv"
    notifications = "Notification_export.csv"
    policy_acceptances = "PolicyAcceptance_export.csv"
    public_profiles = "PublicProfile_export.csv"
    reports = "Report_export.csv"
    saved_listings = "SavedListing_export.csv"
    verification_requests = "VerificationRequest_export.csv"
    platform_settings = "PlatformSetting_export.csv"
}

$enums = @{
    "business_listings.status" = @("draft","pending","published","rejected","suspended","paused","removed")
    "business_listings.verification_status" = @("unverified","pending","verified","declined")
    "investment_opportunities.status" = @("draft","pending","published","rejected","suspended","paused","funding_completed","removed")
    "investment_opportunities.listing_tier" = @("free","featured","premium")
    "investment_opportunities.operating_status" = @("operating","expanding","new_project","seasonal")
    "investment_opportunities.funding_purpose" = @("expansion","new_branch","equipment","inventory","operations","marketing","technology","project","other")
    "inquiries.kind" = @("business","investment")
    "inquiries.status" = @("new","responded","closed")
    "investment_inquiries.contact_preference" = @("platform","email","phone")
    "investment_inquiries.status" = @("pending","viewed","in_discussion","accepted","declined","closed")
    "investment_documents.doc_type" = @("registration","financials","performance","photos","other")
    "saved_listings.kind" = @("business","investment")
    "reports.kind" = @("business","investment")
    "reports.status" = @("open","resolved","dismissed")
    "public_profiles.contact_preference" = @("platform_only","email","phone")
    "verification_requests.status" = @("pending","approved","declined")
}

$numericFields = @{
    "business_listings" = @("asking_price","years_in_operation","annual_revenue","annual_net_profit","monthly_expenses","inventory_value","employees_count")
    "categories" = @("order")
    "investment_opportunities" = @("years_in_operation","investment_required","min_investment","max_investment","investors_accepted","profit_share_percentage","ownership_percentage","company_valuation","project_budget","project_investor_contribution","project_profit_percentage")
    "investment_inquiries" = @("proposed_amount")
    "platform_settings" = @("featured_slots","max_photos","listing_expiry_days")
}

$booleanFields = @{
    "business_listings" = @("is_confidential","price_negotiable","financials_disclosed","inventory_included","featured","is_demo")
    "categories" = @("active")
    "investment_opportunities" = @("is_confidential","featured")
    "inquiries" = @("owner_unread","buyer_unread")
    "notifications" = @("read")
    "platform_settings" = @("auto_approve_listings","require_verification","announcement_enabled")
}

$jsonFields = @{
    "business_listings" = @("photos")
    "categories" = @("subcategories")
    "investment_opportunities" = @("photos")
}

$timestampFields = @{
    "business_listings" = @("created_date","updated_date","published_date")
    "categories" = @("created_date","updated_date")
    "inquiries" = @("created_date","updated_date","last_activity")
    "investment_documents" = @("created_date","updated_date")
    "investment_opportunities" = @("created_date","updated_date","published_date","funding_completed_date")
    "investment_inquiries" = @("created_date","updated_date")
    "messages" = @("created_date","updated_date")
    "notifications" = @("created_date","updated_date")
    "policy_acceptances" = @("created_date","updated_date","accepted_at")
    "public_profiles" = @("created_date","updated_date")
    "reports" = @("created_date","updated_date")
    "saved_listings" = @("created_date","updated_date")
    "verification_requests" = @("created_date","updated_date")
    "platform_settings" = @("created_date","updated_date")
}

$dateOnlyFields = @{
    "investment_opportunities" = @("funding_deadline")
}

$requiredFields = @{
    "business_listings" = @("id","title","category","district","description","asking_price","status")
    "investment_opportunities" = @("id","title","status")
    "inquiries" = @("id","listing_id","listing_owner_id","buyer_id","message","status")
    "investment_documents" = @("id","investment_id","name","file_uri")
    "messages" = @("id","inquiry_id","sender_id","body")
    "notifications" = @("id","user_id","title")
    "public_profiles" = @("id","username","username_lower","display_name")
    "verification_requests" = @("id","listing_id","user_id","status")
    "categories" = @("id","name")
    "platform_settings" = @("id","key")
}

$allKnownCrossTableIds = @{}
$sourceRowsByTable = @{}

foreach ($entry in $entityFiles.GetEnumerator()) {
    $path = Join-Path $exportDir $entry.Value
    if (-not (Test-Path $path)) {
        Add-Failure $manifest $entry.Key "" "" "Missing export file"
        continue
    }

    $rows = @(Import-Csv -LiteralPath $path)
    $sourceRowsByTable[$entry.Key] = $rows

    $ids = @($rows | ForEach-Object { $_.id } | Where-Object { -not [string]::IsNullOrWhiteSpace([string]$_) })
    $duplicateGroups = @($ids | Group-Object | Where-Object { $_.Count -gt 1 })
    foreach ($group in $duplicateGroups) {
        $manifest.duplicates += [pscustomobject]@{
            table = $entry.Key
            legacyId = $group.Name
            count = $group.Count
        }
    }

    foreach ($row in $rows) {
        $id = [string]$row.id
        if ([string]::IsNullOrWhiteSpace($id)) {
            Add-Failure $manifest $entry.Key "" "id" "Missing legacy id"
        }

        if ($requiredFields.ContainsKey($entry.Key)) {
            foreach ($field in $requiredFields[$entry.Key]) {
                if ($field -eq "id") { continue }
                $value = Get-RowProperty $row $field
                if ($null -eq $value -or [string]::IsNullOrWhiteSpace([string]$value)) {
                    Add-Failure $manifest $entry.Key $id $field "Required field is null or empty"
                }
            }
        }

        foreach ($field in @($numericFields[$entry.Key])) {
            if (Test-RowProperty $row $field) {
                try { [void](Convert-NullableNumber (Get-RowProperty $row $field)) } catch {
                    Add-Failure $manifest $entry.Key $id $field $_.Exception.Message
                }
            }
        }

        foreach ($field in @($booleanFields[$entry.Key])) {
            if (Test-RowProperty $row $field) {
                try { [void](Convert-NullableBoolean (Get-RowProperty $row $field)) } catch {
                    Add-Failure $manifest $entry.Key $id $field $_.Exception.Message
                }
            }
        }

        foreach ($field in @($jsonFields[$entry.Key])) {
            if (Test-RowProperty $row $field) {
                try { [void](Convert-NullableJson (Get-RowProperty $row $field)) } catch {
                    Add-Failure $manifest $entry.Key $id $field $_.Exception.Message
                }
            }
        }

        foreach ($field in @($timestampFields[$entry.Key])) {
            if (Test-RowProperty $row $field) {
                try { [void](Convert-NullableDate (Get-RowProperty $row $field)) } catch {
                    Add-Failure $manifest $entry.Key $id $field $_.Exception.Message
                }
            }
        }

        foreach ($field in @($dateOnlyFields[$entry.Key])) {
            if (Test-RowProperty $row $field) {
                try { [void](Convert-NullableDateOnly (Get-RowProperty $row $field)) } catch {
                    Add-Failure $manifest $entry.Key $id $field $_.Exception.Message
                }
            }
        }

        foreach ($key in $enums.Keys) {
            $parts = $key.Split(".")
            if ($parts[0] -ne $entry.Key) { continue }
            $field = $parts[1]
            if (Test-RowProperty $row $field) {
                $value = [string](Get-RowProperty $row $field)
                if (-not [string]::IsNullOrWhiteSpace($value) -and $value -notin $enums[$key]) {
                    Add-Failure $manifest $entry.Key $id $field "Unsupported enum value '$value'"
                }
            }
        }
    }

    $manifest.entities += [pscustomobject]@{
        table = $entry.Key
        sourceFile = $entry.Value
        sourceRows = $rows.Count
        duplicateIds = $duplicateGroups.Count
    }
}

$businessIds = @($sourceRowsByTable["business_listings"] | ForEach-Object { $_.id } | Where-Object { $_ })
$investmentIds = @($sourceRowsByTable["investment_opportunities"] | ForEach-Object { $_.id } | Where-Object { $_ })
$inquiryIds = @($sourceRowsByTable["inquiries"] | ForEach-Object { $_.id } | Where-Object { $_ })

foreach ($row in @($sourceRowsByTable["investment_opportunities"])) {
    if ($row.business_listing_id -and $row.business_listing_id -notin $businessIds) {
        Add-Failure $manifest "investment_opportunities" $row.id "business_listing_id" "Missing business listing reference"
    }
}
foreach ($row in @($sourceRowsByTable["inquiries"])) {
    if ($row.listing_id -and $row.listing_id -notin $businessIds -and $row.listing_id -notin $investmentIds) {
        Add-Failure $manifest "inquiries" $row.id "listing_id" "Missing business or investment listing reference"
    }
}
foreach ($row in @($sourceRowsByTable["messages"])) {
    if ($row.inquiry_id -and $row.inquiry_id -notin $inquiryIds) {
        Add-Failure $manifest "messages" $row.id "inquiry_id" "Missing inquiry reference"
    }
}
foreach ($row in @($sourceRowsByTable["investment_documents"])) {
    if ($row.investment_id -and $row.investment_id -notin $investmentIds) {
        Add-Failure $manifest "investment_documents" $row.id "investment_id" "Missing investment reference"
    }
}
foreach ($row in @($sourceRowsByTable["verification_requests"])) {
    if ($row.listing_id -and $row.listing_id -notin $businessIds) {
        Add-Failure $manifest "verification_requests" $row.id "listing_id" "Missing business listing reference"
    }
}

$userRows = @(Import-Csv (Join-Path $exportDir "New_Owner-users.csv"))
$legacyRefs = @{}
foreach ($tableName in $sourceRowsByTable.Keys) {
    foreach ($row in @($sourceRowsByTable[$tableName])) {
        foreach ($property in $row.PSObject.Properties) {
            if ($property.Name -match "(created_by_id|owner_id|buyer_id|listing_owner_id|sender_id|user_id|reporter_id|investor_id)$" -and $property.Value) {
                $legacyRefs[[string]$property.Value] = $true
            }
        }
    }
}

$identityReport = [ordered]@{
    totalBase44Users = $userRows.Count
    uniqueLegacyReferences = $legacyRefs.Count
    successfullyMapped = 0
    csvCorrelatedIdentities = 3
    unmapped = 4
    ambiguous = 0
    conflicting = 0
    reason = "Four accounts are confirmed separate identities. The CSV lacks legacy IDs and Supabase UUIDs; no email-only or UUID inference was used."
}
$manifest.identity = $identityReport

$adminRows = @($userRows | Where-Object { [string]$_.role -eq "admin" })
$manifest.adminIdentity = [ordered]@{
    authoritativeBase44AdminRoleRows = $adminRows.Count
    activeAdminRows = @($adminRows | Where-Object { [string]$_.status -eq "active" }).Count
    invitedAdminRows = @($adminRows | Where-Object { [string]$_.status -eq "invited" }).Count
    confirmedPrimaryAdminName = "Thawfeek Naziff"
    confirmedPrimaryAdminEmail = "thawfeeknaziff1@gmail.com"
    confirmedPrimaryAdminLegacyId = "6adb3dfbbc31436481cb6427"
    confirmedPrimaryAdminPublicProfileId = "6aed75647d4dee1a9e6e6110"
    legacyReferenceMatchCount = 65
    confirmedPrimaryAdminUUID = $null
    confirmedInvitedAdminUUID = $null
    restoreStatus = "Primary legacy ID confirmed; blocked on Supabase Auth UUID verification"
}

$profiles = @(Import-Csv (Join-Path $exportDir "PublicProfile_export.csv"))
$accountIndex = 0
foreach ($row in $userRows) {
    $accountIndex++
    $profileMatches = @()
    $legacyId = $null
    $profileId = $null
    if (-not [string]::IsNullOrWhiteSpace([string]$row.username)) {
        $profileMatches = @($profiles | Where-Object { $_.username -eq $row.username })
    }
    if ($profileMatches.Count -eq 1) {
        $legacyId = [string]$profileMatches[0].created_by_id
        $profileId = [string]$profileMatches[0].id
    }
    $mappingStatus = "Unmapped: no legacy Base44 ID or Supabase Auth UUID"
    if ($profileMatches.Count -eq 1) {
        $mappingStatus = "Profile-correlated only; Supabase Auth UUID unavailable"
    } elseif ($profileMatches.Count -gt 1) {
        $mappingStatus = "Ambiguous profile match; no UUID inferred"
    }
    $manifest.unresolvedUsers += [pscustomobject]@{
        accountIndex = $accountIndex
        emailPresent = -not [string]::IsNullOrWhiteSpace([string]$row.email)
        role = [string]$row.role
        status = [string]$row.status
        legacyId = $legacyId
        publicProfileId = $profileId
        profileMatchCount = $profileMatches.Count
        mappingStatus = $mappingStatus
    }
}

$downloads = @()
foreach ($tableName in $sourceRowsByTable.Keys) {
    foreach ($row in @($sourceRowsByTable[$tableName])) {
        foreach ($field in @("photos","logo_url","avatar_url","file_uri","evidence_file_uri")) {
            if (Test-RowProperty $row $field -and (Get-RowProperty $row $field)) {
                $manifest.skipped += [pscustomobject]@{
                    table = $tableName
                    id = $row.id
                    field = $field
                    reason = "File download/storage upload is deferred"
                }
            }
        }
    }
}

$manifest.duplicateBusinessListingCopy = [pscustomobject]@{
    canonical = "01-Base44-Data-Exports/BusinessListing_export.csv"
    duplicateOutsideRepository = "Downloads/BusinessListing_export.csv"
    action = "Excluded from import; neither original modified"
}

$timestamp = (Get-Date).ToUniversalTime().ToString("yyyyMMddTHHmmssZ")
$reportPath = Join-Path $reportDir "phase3b-preflight-$timestamp.json"
$manifest | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath $reportPath -Encoding UTF8

if (-not $Execute) {
    Write-Host "Phase 3B preflight completed in dry-run mode."
    Write-Host "No database or storage operation was executed."
    Write-Host "Failures: $(@($manifest.failures).Count)"
    Write-Host "Report: $reportPath"
    exit 0
}

throw "Execution is not enabled by this correction utility. It requires a separately reviewed, isolated execution implementation with transaction and rollback support."
