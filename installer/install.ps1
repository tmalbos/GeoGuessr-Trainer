# PlonkMe installer and updater (Windows).
# Run it again at any time: it updates the app and keeps your games, settings and edited clues.
$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$CodeRepo = "tmalbos/PlonkMe"
$DataRepo = "tmalbos/PlonkMe-data"
$Root  = Join-Path $env:LOCALAPPDATA "PlonkMe"
$Data  = Join-Path $Root "data"
$Tools = Join-Path $Root "tools"
$Temp  = Join-Path $env:TEMP "PlonkMe-install"

function Step($text) { Write-Host ""; Write-Host "==> $text" -ForegroundColor Cyan }

function Get-File($url, $dest) {
    try { Invoke-WebRequest -Uri $url -OutFile $dest -UseBasicParsing }
    catch { throw "Could not download $url`n$($_.Exception.Message)" }
}

function Expand-Zip($zip, $dest) {
    New-Item -ItemType Directory -Force -Path $dest | Out-Null
    if (Get-Command tar.exe -ErrorAction SilentlyContinue) {
        & tar.exe -xf $zip -C $dest
        if ($LASTEXITCODE -ne 0) { throw "Could not unpack $zip" }
    } else {
        Expand-Archive -Path $zip -DestinationPath $dest -Force
    }
}

# robocopy: fast, merges folders. Exit codes below 8 mean success.
function Copy-Tree($from, $to) {
    & robocopy.exe $from $to /E /NFL /NDL /NJH /NJS /NP | Out-Null
    if ($LASTEXITCODE -ge 8) { throw "Copying files to $to failed." }
}

try {
    Write-Host "PlonkMe installer" -ForegroundColor Green
    Remove-Item $Temp -Recurse -Force -ErrorAction SilentlyContinue
    New-Item -ItemType Directory -Force -Path $Root, $Data, $Tools, $Temp | Out-Null

    # Close the app if it is running, so its files can be replaced.
    Get-Process python, pythonw -ErrorAction SilentlyContinue |
        Where-Object { $_.Path -and $_.Path.StartsWith($Root) } |
        Stop-Process -Force

    # 1. uv: downloads and manages Python for the app, so nothing has to be installed by hand.
    $uv = Join-Path $Tools "uv\uv.exe"
    if (-not (Test-Path $uv)) {
        Step "Downloading uv (it sets up Python)"
        $arch = if ($env:PROCESSOR_ARCHITECTURE -eq "ARM64") { "aarch64" } else { "x86_64" }
        $zip = Join-Path $Temp "uv.zip"
        Get-File "https://github.com/astral-sh/uv/releases/latest/download/uv-$arch-pc-windows-msvc.zip" $zip
        $uvDir = Join-Path $Tools "uv"
        Expand-Zip $zip $uvDir
        $found = Get-ChildItem $uvDir -Recurse -Filter uv.exe | Select-Object -First 1
        if (-not $found) { throw "uv.exe was not found in the download." }
        if ($found.FullName -ne $uv) { Move-Item $found.FullName $uv -Force }
    }

    # 2. The app. src and frontend are replaced as a whole; data is never touched here.
    Step "Downloading PlonkMe"
    $codeZip = Join-Path $Temp "PlonkMe.zip"
    Get-File "https://github.com/$CodeRepo/releases/latest/download/PlonkMe.zip" $codeZip
    $codeDir = Join-Path $Temp "code"
    Expand-Zip $codeZip $codeDir
    foreach ($old in "src", "frontend") { Remove-Item (Join-Path $Root $old) -Recurse -Force -ErrorAction SilentlyContinue }
    Copy-Tree $codeDir $Root

    # 3. Python libraries.
    Step "Installing Python libraries (the first time this takes a few minutes)"
    Push-Location $Root
    try {
        $syncArgs = @("sync", "--no-install-project", "--python", "3.12")
        if (Test-Path (Join-Path $Root "uv.lock")) { $syncArgs += "--frozen" }
        & $uv @syncArgs
        if ($LASTEXITCODE -ne 0) { throw "Installing the Python libraries failed." }
    } finally { Pop-Location }

    # 4. Data pack: clues, map layers and the empty reference database. Only downloaded when there is a new one.
    Step "Checking the data pack"
    $versionFile = Join-Path $Data ".data-version"
    $installed = if (Test-Path $versionFile) { (Get-Content $versionFile -Raw).Trim() } else { "" }
    $release = Invoke-RestMethod -Uri "https://api.github.com/repos/$DataRepo/releases/latest" -Headers @{ "User-Agent" = "PlonkMe-installer" }
    $latest = $release.tag_name
    if ($installed -ne $latest -or -not (Test-Path (Join-Path $Data "clues"))) {
        Step "Downloading data $latest (large download, please wait)"
        $dataZip = Join-Path $Temp "PlonkMe-data.zip"
        Get-File "https://github.com/$DataRepo/releases/download/$latest/PlonkMe-data.zip" $dataZip
        $dataDir = Join-Path $Temp "data"
        Expand-Zip $dataZip $dataDir
        Remove-Item (Join-Path $Data "geo") -Recurse -Force -ErrorAction SilentlyContinue
        Copy-Tree $dataDir $Data   # clues are merged: files from the pack win, files you added stay
        Set-Content -Path $versionFile -Value $latest
    }
    $db = Join-Path $Data "geoguessr.db"
    if (-not (Test-Path $db)) { Copy-Item (Join-Path $Data "reference.db") $db }

    # 5. Shortcuts (desktop and Start menu).
    Step "Creating shortcuts"
    $pyw = Join-Path $Root ".venv\Scripts\pythonw.exe"
    $shell = New-Object -ComObject WScript.Shell
    $places = @([Environment]::GetFolderPath("Desktop"), (Join-Path $env:APPDATA "Microsoft\Windows\Start Menu\Programs"))
    foreach ($dir in $places) {
        $lnk = $shell.CreateShortcut((Join-Path $dir "PlonkMe.lnk"))
        $lnk.TargetPath = $pyw
        $lnk.Arguments = "-m src.launcher"
        $lnk.WorkingDirectory = $Root
        $lnk.Description = "PlonkMe"
        $lnk.Save()
    }

    Remove-Item $Temp -Recurse -Force -ErrorAction SilentlyContinue
    Step "Done. Starting PlonkMe..."
    Start-Process -FilePath $pyw -ArgumentList "-m", "src.launcher" -WorkingDirectory $Root
    Write-Host "Use the PlonkMe shortcut on your desktop to open it again." -ForegroundColor Green
    Start-Sleep -Seconds 4
}
catch {
    Write-Host ""
    Write-Host "Install failed: $($_.Exception.Message)" -ForegroundColor Red
    Read-Host "Press Enter to close"
    exit 1
}
