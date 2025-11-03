#!/bin/bash

# Azure Container Apps deployment script for socket-server
# Prerequisites:
# - Azure CLI installed and logged in
# - Docker installed
# - Azure Container Registry (ACR) created or access to one

set -e

# Configuration - Update these values
RESOURCE_GROUP="chainreaction-rg"
LOCATION="eastus"
CONTAINER_APP_NAME="socket-server"
ACR_NAME="chainreactionacr"  # Your Azure Container Registry name
IMAGE_NAME="socket-server"
IMAGE_TAG="latest"
ENVIRONMENT_NAME="chainreaction-env"
SOCKET_PORT="3001"

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Starting Azure Container Apps deployment...${NC}"

# Check if Azure CLI is installed
if ! command -v az &> /dev/null; then
    echo -e "${RED}❌ Azure CLI is not installed. Please install it first.${NC}"
    exit 1
fi

# Check if logged in to Azure
if ! az account show &> /dev/null; then
    echo -e "${YELLOW}⚠️  Not logged in to Azure. Please run: az login${NC}"
    exit 1
fi

# Create resource group if it doesn't exist
echo -e "${GREEN}📦 Creating resource group...${NC}"
az group create --name $RESOURCE_GROUP --location $LOCATION || echo "Resource group already exists"

# Create Azure Container Registry if it doesn't exist
echo -e "${GREEN}📦 Checking/creating Azure Container Registry...${NC}"
ACR_EXISTS=$(az acr list --resource-group $RESOURCE_GROUP --query "[?name=='$ACR_NAME'].name" -o tsv)
if [ -z "$ACR_EXISTS" ]; then
    echo -e "${YELLOW}Creating new ACR: $ACR_NAME${NC}"
    az acr create --resource-group $RESOURCE_GROUP --name $ACR_NAME --sku Basic --admin-enabled true
else
    echo -e "${GREEN}ACR already exists: $ACR_NAME${NC}"
fi

# Get ACR login server
ACR_LOGIN_SERVER=$(az acr show --name $ACR_NAME --resource-group $RESOURCE_GROUP --query loginServer -o tsv)
echo -e "${GREEN}ACR Login Server: $ACR_LOGIN_SERVER${NC}"

# Build and push Docker image
echo -e "${GREEN}🐳 Building Docker image...${NC}"
docker build --platform linux/amd64 -t $ACR_LOGIN_SERVER/$IMAGE_NAME:$IMAGE_TAG .

echo -e "${GREEN}🔐 Logging in to ACR...${NC}"
az acr login --name $ACR_NAME

echo -e "${GREEN}📤 Pushing image to ACR...${NC}"
docker push $ACR_LOGIN_SERVER/$IMAGE_NAME:$IMAGE_TAG

# Install/update Container Apps extension
echo -e "${GREEN}📦 Installing Azure Container Apps extension...${NC}"
az extension add --name containerapp --upgrade || echo "Extension already installed"

# Create Container Apps environment if it doesn't exist
echo -e "${GREEN}🌍 Creating Container Apps environment...${NC}"
ENV_EXISTS=$(az containerapp env list --resource-group $RESOURCE_GROUP --query "[?name=='$ENVIRONMENT_NAME'].name" -o tsv)
if [ -z "$ENV_EXISTS" ]; then
    az containerapp env create \
        --name $ENVIRONMENT_NAME \
        --resource-group $RESOURCE_GROUP \
        --location $LOCATION
else
    echo -e "${GREEN}Environment already exists: $ENVIRONMENT_NAME${NC}"
fi

# Get ACR credentials
ACR_USERNAME=$(az acr credential show --name $ACR_NAME --query username -o tsv)
ACR_PASSWORD=$(az acr credential show --name $ACR_NAME --query passwords[0].value -o tsv)

# Create or update Container App
echo -e "${GREEN}🚀 Creating/updating Container App...${NC}"
az containerapp create \
    --name $CONTAINER_APP_NAME \
    --resource-group $RESOURCE_GROUP \
    --environment $ENVIRONMENT_NAME \
    --image $ACR_LOGIN_SERVER/$IMAGE_NAME:$IMAGE_TAG \
    --registry-server $ACR_LOGIN_SERVER \
    --registry-username $ACR_USERNAME \
    --registry-password $ACR_PASSWORD \
    --target-port $SOCKET_PORT \
    --ingress external \
    --min-replicas 1 \
    --max-replicas 5 \
    --cpu 1.0 \
    --memory 2.0Gi \
    --env-vars \
        SOCKET_PORT=$SOCKET_PORT \
        CLIENT_URL="https://your-nextjs-app.azurewebsites.net" \
    --query properties.configuration.ingress.fqdn -o tsv || \
az containerapp update \
    --name $CONTAINER_APP_NAME \
    --resource-group $RESOURCE_GROUP \
    --image $ACR_LOGIN_SERVER/$IMAGE_NAME:$IMAGE_TAG \
    --set-env-vars \
        SOCKET_PORT=$SOCKET_PORT \
        CLIENT_URL="https://your-nextjs-app.azurewebsites.net" \
    --query properties.configuration.ingress.fqdn -o tsv

# Get the FQDN
FQDN=$(az containerapp show --name $CONTAINER_APP_NAME --resource-group $RESOURCE_GROUP --query properties.configuration.ingress.fqdn -o tsv)

echo -e "${GREEN}✅ Deployment complete!${NC}"
echo -e "${GREEN}🌐 Your socket-server is available at: https://$FQDN${NC}"
echo -e "${YELLOW}⚠️  Don't forget to update CLIENT_URL in the environment variables with your Next.js app URL${NC}"
echo -e "${YELLOW}💡 To update environment variables, run:${NC}"
echo -e "   az containerapp update --name $CONTAINER_APP_NAME --resource-group $RESOURCE_GROUP --set-env-vars CLIENT_URL='https://your-actual-nextjs-url.com'"

