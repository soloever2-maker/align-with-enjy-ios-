from pathlib import Path
import xml.etree.ElementTree as ET
p = Path("android/app/src/main/AndroidManifest.xml")
android = "http://schemas.android.com/apk/res/android"
tools = "http://schemas.android.com/tools"
ET.register_namespace("android", android)
ET.register_namespace("tools", tools)
name = "{%s}name" % android
root = ET.parse(p).getroot()
for item in root.findall("uses-permission"):
    if item.get(name) == "android.permission.INTERNET":
        root.remove(item)
ET.SubElement(root, "uses-permission", {name:"android.permission.INTERNET","{%s}node"%tools:"remove"})
ET.SubElement(root, "uses-permission", {name:"android.permission.USE_BIOMETRIC"})
root.find("application").set("{%s}allowBackup"%android,"false")
ET.ElementTree(root).write(p,encoding="utf-8",xml_declaration=True)
