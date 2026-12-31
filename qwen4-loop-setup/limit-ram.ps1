# Keeps llama-server from filling the PC's RAM. start.bat runs this for you.
# Limit in MB: 16000 is for a PC with 32 GB. It needs no admin rights and ends with the server.
$limitMB = 16000

Add-Type -Namespace Win -Name Memory -MemberDefinition '[DllImport("kernel32.dll", SetLastError=true)] public static extern bool SetProcessWorkingSetSizeEx(IntPtr process, IntPtr min, IntPtr max, uint flags);'
$server = Join-Path $PSScriptRoot 'llama-server.exe'
for ($i = 0; $i -lt 120; $i++) {
    $p = Get-Process llama-server -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $server } | Select-Object -First 1
    if ($p) {
        $ok = [Win.Memory]::SetProcessWorkingSetSizeEx($p.Handle, [IntPtr]200MB, [IntPtr]([int64]$limitMB * 1MB), 6)
        if ($ok) { Write-Host "RAM limit set: $limitMB MB" } else { Write-Host 'RAM limit could not be set' }
        exit
    }
    Start-Sleep -Milliseconds 250
}
