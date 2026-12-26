; One file: double-click it, and the game is installed for that user, with a desktop shortcut. No administrator rights needed.
Unicode true
!define NAME "Apex Horizon"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\ApexHorizon"
Name "${NAME}"
OutFile "..\dist\Apex-Horizon-Windows-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\Apex Horizon"
RequestExecutionLevel user
SetCompressor lzma
SetCompressorDictSize 32
Icon "icon.ico"
UninstallIcon "icon.ico"
BrandingText "Based on LIBRACE by itsmesherry"
AutoCloseWindow true
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles
!include x64.nsh
!include WinVer.nsh
Function .onInit
  ${IfNot} ${RunningX64}
  ${OrIfNot} ${AtLeastWin10}
    MessageBox MB_ICONSTOP "The game needs 64-bit Windows 10 or later."
    Abort
  ${EndIf}
FunctionEnd
Section
  SetOutPath "$INSTDIR"
  StrCpy $1 0
  wait: ; an update is started by the game itself: give it half a minute to close
  IfFileExists "$INSTDIR\Apex Horizon.exe" 0 closed
  ClearErrors
  FileOpen $0 "$INSTDIR\Apex Horizon.exe" a
  ${If} ${Errors}
    IntOp $1 $1 + 1
    ${If} $1 > 60
      MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Close Apex Horizon, then press Retry." /SD IDCANCEL IDRETRY wait
      Abort
    ${EndIf}
    Sleep 500
    Goto wait
  ${EndIf}
  FileClose $0
  closed:
  ClearErrors
  File /r "..\dist\win-unpacked\*.*"
  ${If} ${Errors}
    MessageBox MB_ICONSTOP "Some files could not be written. Close the game if it is running, check that the disk has 1 GB free, and try again."
    Abort
  ${EndIf}
  CreateShortcut "$DESKTOP\Apex Horizon.lnk" "$INSTDIR\Apex Horizon.exe"
  CreateShortcut "$SMPROGRAMS\Apex Horizon.lnk" "$INSTDIR\Apex Horizon.exe"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "${NAME}"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\Apex Horizon.exe"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
  IfSilent +2
  Exec '"$INSTDIR\Apex Horizon.exe"'
SectionEnd
Section "Uninstall"
  Delete "$DESKTOP\Apex Horizon.lnk"
  Delete "$SMPROGRAMS\Apex Horizon.lnk"
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  Delete "$INSTDIR\*.dll"
  Delete "$INSTDIR\*.pak"
  Delete "$INSTDIR\*.bin"
  Delete "$INSTDIR\*.dat"
  Delete "$INSTDIR\*.json"
  Delete "$INSTDIR\*.txt"
  Delete "$INSTDIR\*.html"
  Delete "$INSTDIR\Apex Horizon.exe"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
