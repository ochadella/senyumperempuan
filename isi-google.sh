printf 'Tempel Client ID, lalu Enter: '; read -r ID
printf 'Tempel Client Secret (tidak kelihatan), lalu Enter: '; read -rs SECRET; echo
if [ -z "$ID" ] || [ -z "$SECRET" ]; then echo 'Ada yang kosong, tidak disimpan'; exit 1; fi
{ grep -v '^GOOGLE_CLIENT_' .env.local; printf 'GOOGLE_CLIENT_ID=%s\nGOOGLE_CLIENT_SECRET=%s\n' "$ID" "$SECRET"; } > .env.tmp && mv .env.tmp .env.local
echo 'Tersimpan'
