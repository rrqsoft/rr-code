!include "StrFunc.nsh"
!ifdef BUILD_UNINSTALLER
  ${UnStrRep}
  !define RrwStrRep '${UnStrRep}'
!else
  ${StrRep}
  !define RrwStrRep '${StrRep}'
  Var rrwAppWasRunning
!endif

!macro customAppRunningMessages
  !ifndef BUILD_UNINSTALLER
    StrCpy $rrwAppWasRunning 1
  !endif
  Push $0
  Push $1
  ${If} $IsPowerShellAvailable == 0
    System::Call 'kernel32::SetEnvironmentVariable(t "RRW_INSTALL_DIR", t "$INSTDIR")'
    nsExec::ExecToStack /TIMEOUT=${POWERSHELL_TIMEOUT_MS} `"$PowerShellPath" -NoProfile -NonInteractive -C "Get-CimInstance -ClassName Win32_Process | Where-Object { $$_.ExecutablePath -and [IO.Path]::GetDirectoryName($$_.ExecutablePath) -eq $$env:RRW_INSTALL_DIR } | ForEach-Object { [IO.Path]::GetFileNameWithoutExtension($$_.ExecutablePath) } | Where-Object { $$_ -in 'rrw (Alpha)', 'rrw (Beta)', 'rrw (Nightly)' } | Select-Object -First 1 | ForEach-Object { [Console]::Write($$_) }"`
    Pop $0
    Pop $1
    System::Call 'kernel32::SetEnvironmentVariable(t "RRW_INSTALL_DIR", p 0)'
    ${If} $0 == 0
      ${If} $1 == "rrw (Alpha)"
      ${OrIf} $1 == "rrw (Beta)"
      ${OrIf} $1 == "rrw (Nightly)"
        ${RrwStrRep} $appRunningMessage $appRunningMessage "${PRODUCT_NAME}" $1
        ${RrwStrRep} $appClosingMessage $appClosingMessage "${PRODUCT_NAME}" $1
        ${RrwStrRep} $appCannotBeClosedMessage $appCannotBeClosedMessage "${PRODUCT_NAME}" $1
      ${EndIf}
    ${EndIf}
  ${EndIf}
  Pop $1
  Pop $0
!macroend

!macro customInstall
  !ifndef DO_NOT_CREATE_START_MENU_SHORTCUT
    ${IfNot} ${FileExists} "$newStartMenuLink"
      !insertmacro createMenuDirectory
      CreateShortCut "$newStartMenuLink" "$appExe" "" "$appExe" 0 "" "" "${APP_DESCRIPTION}"
      ClearErrors
      WinShell::SetLnkAUMI "$newStartMenuLink" "${APP_ID}"
    ${EndIf}
  !endif

  # The template relaunches after a silent install only with --force-run, which WinGet does not pass.
  ${If} ${Silent}
  ${AndIfNot} ${isForceRun}
  ${AndIf} $rrwAppWasRunning == 1
    HideWindow
    ${StdUtils.ExecShellAsUser} $0 "$launchLink" "open" ""
  ${EndIf}
!macroend
