set -e

rm -rf deployment
mkdir -p deployment/wwwroot

cp index.html deployment/index.html
cp pages/average-per-set.html deployment/average-per-set.html
cp -r wwwroot/. deployment/wwwroot/

echo "Build completed successfully. Deploying to Cloudflare..."

npx wrangler deploy