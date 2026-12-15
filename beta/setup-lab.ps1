# Windows PowerShell 5.1+. Run once as the owner of the Android repository.
# This key is only for com.alignwithenjy.app.lab. No Play Store keys are used.
& {
  $ErrorActionPreference = 'Stop'
  $repo = 'soloever2-maker/align-with-enjy-ios-'
  $name = 'ENJY_LAB_SIGNING_V1'
  gh auth status --hostname github.com --active
  if ($LASTEXITCODE -ne 0) {
    gh auth login --hostname github.com --web --git-protocol https
    if ($LASTEXITCODE -ne 0) { throw 'GitHub sign-in failed.' }
  }
  $owner = gh api user --jq .login
  if ($LASTEXITCODE -ne 0 -or $owner -ne 'soloever2-maker') { throw 'Sign in with gh auth login as soloever2-maker first.' }
  $names = gh secret list --repo $repo --json name --jq '.[].name'
  if ($LASTEXITCODE -ne 0) { throw 'Cannot verify repository secrets.' }
  if (@($names) -contains $name) { Write-Host 'Already configured. No change.'; return }
  $dir = Join-Path $env:LOCALAPPDATA 'EnjyLab'
  New-Item -Path $dir -ItemType Directory -Force | Out-Null
  $path = Join-Path $dir 'signing-v1.dpapi'
  if (!(Test-Path -LiteralPath $path)) {
    $rsa = [System.Security.Cryptography.RSACng]::new(3072)
    $req = [System.Security.Cryptography.X509Certificates.CertificateRequest]::new('CN=Enjy Lab Android',$rsa,[System.Security.Cryptography.HashAlgorithmName]::SHA256,[System.Security.Cryptography.RSASignaturePadding]::Pkcs1)
    $cert = $req.CreateSelfSigned([datetimeoffset]::UtcNow.AddDays(-1),[datetimeoffset]::UtcNow.AddYears(30))
    try {
      $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
      $bytes = New-Object byte[] 32
      $rng.GetBytes($bytes)
      $rng.Dispose()
      $pass = [Convert]::ToBase64String($bytes)
      $pfx = [Convert]::ToBase64String($cert.Export([System.Security.Cryptography.X509Certificates.X509ContentType]::Pfx,$pass))
      $json = @{pass=$pass;pfx=$pfx} | ConvertTo-Json -Compress
      $value = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($json))
      $sealed = ConvertTo-SecureString $value -AsPlainText -Force | ConvertFrom-SecureString
      $sealed | Out-File -FilePath $path -Encoding ascii -NoClobber
    } finally { $cert.Dispose(); $rsa.Dispose() }
  }
  $secure = Get-Content -LiteralPath $path | ConvertTo-SecureString
  $payload = [System.Net.NetworkCredential]::new('lab',$secure).Password
  $data = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($payload)) | ConvertFrom-Json
  $check = [System.Security.Cryptography.X509Certificates.X509Certificate2]::new([Convert]::FromBase64String($data.pfx),$data.pass,[System.Security.Cryptography.X509Certificates.X509KeyStorageFlags]::EphemeralKeySet)
  if (!$check.HasPrivateKey -or $check.Subject -ne 'CN=Enjy Lab Android') { throw 'Invalid Lab certificate.' }
  $digest = [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash($check.RawData)).Replace('-','').ToLowerInvariant()
  $check.Dispose()
  Write-Host "Lab certificate SHA-256: $digest"
  $payload | gh secret set $name --repo $repo
  if ($LASTEXITCODE -ne 0) { throw 'Upload failed. Retry under this Windows user to reuse the saved key.' }
  Write-Host 'Enjy Lab signing is ready. Keep the protected local backup.'
}