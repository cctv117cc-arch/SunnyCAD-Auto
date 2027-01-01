set -e

rm -rf deployment
mkdir -p .deployment/wwwroot

cp index.html .deployment/index.html
cp -r Averager/. .deployment/averager/
cp -r 2d-editor/. .deployment/2d-editor/
cp -r wwwroot/. .deployment/wwwroot/

echo "Build completed successfully. Deploying to Cloudflare..."

npx wrangler deploy
