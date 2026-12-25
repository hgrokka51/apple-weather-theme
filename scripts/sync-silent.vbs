Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")
scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
syncJs = fso.BuildPath(scriptDir, "sync-weather.mjs")
shell.CurrentDirectory = fso.GetParentFolderName(scriptDir)
shell.Run "node """ & syncJs & """ --quiet", 0, False
