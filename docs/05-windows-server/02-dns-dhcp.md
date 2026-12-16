# DNS и DHCP в Windows

**DNS** обязателен для AD: по нему клиенты находят контроллер домена. Поэтому на клиентах DNS-сервером указывают контроллер, а не публичный адрес.

```powershell
Install-WindowsFeature DHCP -IncludeManagementTools
Add-DhcpServerv4Scope -Name "LAN" -StartRange 192.168.10.100 -EndRange 192.168.10.200 -SubnetMask 255.255.255.0
Set-DhcpServerv4OptionValue -ScopeId 192.168.10.0 -Router 192.168.10.1 -DnsServer 192.168.10.2 -DnsDomain "lab.local"
Add-DhcpServerInDC
```

Проверка на клиенте: `ipconfig /all`, `ipconfig /renew`, `nslookup lab.local`.
