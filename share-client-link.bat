@echo off
echo Starting public HTTPS link for your Book Yatra site (http://127.0.0.1:8123)...
echo Keep this window open while your client is viewing the link.
echo.
ssh -T -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R 80:127.0.0.1:8123 nokey@localhost.run
pause
