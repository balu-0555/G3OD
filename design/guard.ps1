param([ValidateSet('check','day','walk','build','sample')][string]$Mode='check')
$ErrorActionPreference='Stop'
Push-Location $PSScriptRoot
function Read-SystemLoad {
    $cpuTotal=(Get-CimInstance Win32_PerfFormattedData_PerfOS_Processor -Filter "Name='_Total'").PercentProcessorTime
    $free=(Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory).AvailableMBytes
    $busy=Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine |
        Where-Object {$_.UtilizationPercentage -gt 0} |
        Group-Object { $_.Name -replace '^pid_\d+_', '' } |
        ForEach-Object {($_.Group | Measure-Object UtilizationPercentage -Sum).Sum}
    $allGPU=($busy | Measure-Object -Maximum).Maximum
    if($null -eq $allGPU){
        if(!(Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine | Select-Object -First 1)){throw 'GPU counters missing'}
        $allGPU=0
    }
    if($null -eq $cpuTotal -or $null -eq $free){throw 'System counters missing'}
    [pscustomobject]@{cpu=$cpuTotal;free=$free;gpu=$allGPU}
}

$total=(Get-CimInstance Win32_OperatingSystem).TotalVisibleMemorySize/1024
$records=[Collections.Generic.List[object]]::new()
function Measure-Headroom {
    $m=Read-SystemLoad
    $row=[pscustomobject]@{utc=[datetime]::UtcNow.ToString('o');cpu=$m.cpu;ram=[math]::Round(100*(1-$m.free/$total),1);gpu=$m.gpu;freeMiB=$m.free}
    $records.Add($row)
    if($row.cpu -ge 80 -or $row.gpu -ge 80 -or $row.ram -ge 80 -or $row.freeMiB -lt 2560){throw 'Early stop at resource threshold'}
}
$url=([uri](Resolve-Path index.html).Path).AbsoluteUri
$chrome='C:\Program Files\Google\Chrome\Application\chrome.exe'
$dir=Join-Path $env:TEMP ([guid]::NewGuid().ToString())
$outFile=Join-Path $dir 'result.txt'
New-Item -Path $dir -ItemType Directory | Out-Null
try {
  $sizes=if($Mode -eq 'check'){'1366,768','1024,720','420,800'}else{'1366,768'}
  foreach($size in $sizes){
    Measure-Headroom
    $options=@('--headless=new','--enable-logging=stderr','--disable-background-networking','--disable-sync','--no-first-run',("--user-data-dir=`"$dir`""),"--window-size=$size")
    if($Mode -eq 'sample'){
      $options+="$url`?sample#walk"
    }else{
      $options+=@('--disable-gpu','--virtual-time-budget=800')
      if($Mode -eq 'check'){$options+=@('--dump-dom',"$url`?check")}
      else{$options+=@("--screenshot=`"$PSScriptRoot\$Mode.png`"","$url`?$Mode#walk")}
    }
    $p=Start-Process -FilePath $chrome -ArgumentList $options -PassThru -WindowStyle Hidden -RedirectStandardOutput $outFile -RedirectStandardError "$dir\errors.log"
    $watch=[Diagnostics.Stopwatch]::StartNew()
    try {
      do {
        Measure-Headroom
        if($Mode -eq 'sample' -and $watch.Elapsed.TotalSeconds -ge 9){break}
        if($watch.Elapsed.TotalSeconds -gt 18){throw 'Timed out'}
      }while(!$p.WaitForExit(180))
    } finally {
      if(!$p.HasExited){$p.Kill($true);$p.WaitForExit()}
    }
    if($Mode -eq 'sample'){
      $event=Get-Content "$dir\errors.log" | Select-String 'POV sample' | Select-Object -Last 1
      if(!$event){throw 'No playback telemetry recorded'}
      $event.Line
    }
    if($Mode -eq 'check'){
      $result=[regex]::Match((Get-Content $outFile -Raw),'<title>.*?</title>').Value
      "$size $result"
      if($result -notmatch 'PASS'){Get-Content "$dir\errors.log" | Select-String 'CONSOLE' | Select-Object -First 5;throw 'Check failed'}
    }
  }
} finally {
  $records | Format-Table
  $records | Export-Csv -Path "local-$Mode.csv" -NoTypeInformation
  Pop-Location
}
