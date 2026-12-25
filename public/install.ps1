param([string]$ExpectedHash)

# Isolate preferences and temporary variables when invoked through irm | iex.
& {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    if ([Environment]::OSVersion.Platform -ne 'Win32NT' -or $PSVersionTable.PSVersion -lt [version]'5.1') {
        throw 'Nami requires Windows and PowerShell 5.1 or later.'
    }
    $build = [int](Get-ItemPropertyValue 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion' CurrentBuildNumber)
    $arch = [Environment]::GetEnvironmentVariable('PROCESSOR_ARCHITECTURE', 'Machine')
    Write-Host "Windows build $build ($arch)"
    if ($build -lt 10240 -or $arch -ne 'AMD64') {
        throw 'Nami requires Windows 10 or later on an x64 PC.'
    }

    $tls = [Net.ServicePointManager]::SecurityProtocol
    $folder = $null
    try {
        if ($PSVersionTable.PSEdition -eq 'Desktop') {
            [Net.ServicePointManager]::SecurityProtocol = $tls -bor [Net.SecurityProtocolType]::Tls12
        }
        $repo = 'vaibhav29-ed/Nami'
        $request = @{ UseBasicParsing = $true; UserAgent = 'Nami-Installer'; TimeoutSec = 60 }
        Write-Host 'Checking GitHub for the latest stable Nami release...'
        $release = Invoke-RestMethod @request -Uri "https://api.github.com/repos/$repo/releases/latest"
        $tag = $release.tag_name
        if ($release.draft -ne $false -or $release.prerelease -ne $false -or $tag -cnotmatch '^v[0-9]+\.[0-9]+\.[0-9]+$') {
            throw 'Invalid stable release metadata.'
        }
        $version = [version]$tag.Substring(1)
        $key = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\Nami'
        if (Test-Path -LiteralPath $key) {
            $installed = Get-ItemPropertyValue -LiteralPath $key -Name DisplayVersion
            if ([version]$installed -ge $version) {
                Write-Host "Nami $installed is already up to date."
                return
            }
            Write-Host "Updating Nami $installed to $version. Quit Nami from the tray before continuing."
        }

        $name = 'Nami-setup.exe'
        $url = "https://github.com/$repo/releases/download/$tag/$name"
        if ($release.assets.name -cnotcontains $name) { throw "Missing $name in $tag." }
        if (!$ExpectedHash) {
            if ($release.assets.name -cnotcontains "$name.sha256") { throw "Missing checksum in $tag." }
            $checksum = Invoke-WebRequest @request -Uri "$url.sha256"
            $ExpectedHash = ([Text.Encoding]::ASCII.GetString($checksum.RawContentStream.ToArray())).Trim()
        }
        if ($ExpectedHash -notmatch '^[a-f0-9]{64}$') { throw 'Invalid SHA-256 checksum.' }

        $folder = New-Item -ItemType Directory -Path (Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString()))
        $file = Join-Path $folder.FullName $name
        Write-Host "Downloading Nami $version for Windows x64..."
        $request.TimeoutSec = 1800
        Invoke-WebRequest @request -Uri $url -OutFile $file
        if ((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $ExpectedHash) {
            throw 'SHA-256 mismatch. Installation stopped.'
        }
        Write-Host 'Checksum verified. Follow the setup wizard.'
        $result = Start-Process -FilePath $file -WorkingDirectory $folder.FullName -PassThru -Wait
        if ($result.ExitCode -ne 0) { throw "Installer exited with code $($result.ExitCode)" }
    } finally {
        [Net.ServicePointManager]::SecurityProtocol = $tls
        if ($folder) {
            if (Test-Path -LiteralPath $file) { Remove-Item -LiteralPath $file -ErrorAction Continue }
            Remove-Item -LiteralPath $folder.FullName -ErrorAction Continue
        }
    }
}
