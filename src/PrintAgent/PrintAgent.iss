[Setup]
AppName=K4PetCare PrintAgent
AppVersion=1.0.0
DefaultDirName={autopf}\K4PetCare\PrintAgent
DefaultGroupName=K4PetCare PrintAgent
OutputBaseFilename=Setup-K4PetCare-PrintAgent-win-x64
Compression=lzma2
SolidCompression=yes
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
PrivilegesRequired=admin
UninstallDisplayIcon={app}\PrintAgent.exe

[Files]
Source: "..\bin\Release\net10.0\win-x64\publish\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Run]
Filename: "{sys}\sc.exe"; Parameters: "stop K4PetCarePrintAgent"; Flags: runhidden; Check: ServiceExists
Filename: "{sys}\timeout.exe"; Parameters: "/t 2 /nobreak"; Flags: runhidden; Check: ServiceExists
Filename: "{sys}\sc.exe"; Parameters: "delete K4PetCarePrintAgent"; Flags: runhidden; Check: ServiceExists
Filename: "{sys}\timeout.exe"; Parameters: "/t 2 /nobreak"; Flags: runhidden; Check: ServiceExists
Filename: "{sys}\sc.exe"; Parameters: "create K4PetCarePrintAgent binPath= ""\""{app}\PrintAgent.exe\"""" start= auto DisplayName= ""K4PetCare PrintAgent"""; Flags: runhidden waituntilterminated
Filename: "{sys}\sc.exe"; Parameters: "description K4PetCarePrintAgent ""Layanan bridge cetak struk K4PetCare untuk printer thermal."""; Flags: runhidden waituntilterminated
Filename: "{sys}\sc.exe"; Parameters: "failure K4PetCarePrintAgent reset= 86400 actions= restart/5000/restart/5000/restart/5000"; Flags: runhidden waituntilterminated
Filename: "{sys}\sc.exe"; Parameters: "start K4PetCarePrintAgent"; Flags: runhidden waituntilterminated

[UninstallRun]
Filename: "{sys}\sc.exe"; Parameters: "stop K4PetcarePrintAgent"; Flags: runhidden waituntilterminated
Filename: "{sys}\sc.exe"; Parameters: "delete K4PetcarePrintAgent"; Flags: runhidden waituntilterminated

[Code]
function ServiceExists: Boolean;
var
  ResultCode: Integer;
begin
  Result := Exec(ExpandConstant('{sys}\sc.exe'), 'query K4PetCarePrintAgent', '', SW_HIDE, ewWaitUntilTerminated, ResultCode) and (ResultCode = 0);
end;