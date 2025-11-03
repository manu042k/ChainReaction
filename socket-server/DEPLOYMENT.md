# Socket Server - Azure Container Apps Deployment Guide

This guide explains how to deploy the socket-server as a Docker container to Azure Container Apps.

## Prerequisites

1. **Azure CLI** installed and configured
   ```bash
   # Install Azure CLI (macOS)
   brew install azure-cli
   
   # Login to Azure
   az login
   ```

2. **Docker** installed and running
   ```bash
   # Verify Docker is running
   docker --version
   ```

3. **Azure Subscription** with appropriate permissions

## Quick Start

1. **Update the deployment script** with your configuration:
   ```bash
   # Edit azure-deploy.sh and update these variables:
   RESOURCE_GROUP="chainreaction-rg"
   LOCATION="eastus"  # or your preferred region
   CONTAINER_APP_NAME="socket-server"
   ACR_NAME="chainreactionacr"  # Must be globally unique
   ```

2. **Make the script executable**:
   ```bash
   chmod +x azure-deploy.sh
   ```

3. **Run the deployment script**:
   ```bash
   ./azure-deploy.sh
   ```

## Manual Deployment Steps

If you prefer to deploy manually or need more control:

### 1. Create Resource Group
```bash
az group create --name chainreaction-rg --location eastus
```

### 2. Create Azure Container Registry (ACR)
```bash
az acr create \
  --resource-group chainreaction-rg \
  --name chainreactionacr \
  --sku Basic \
  --admin-enabled true
```

### 3. Build and Push Docker Image
```bash
# Navigate to socket-server directory
cd socket-server

# Login to ACR
az acr login --name chainreactionacr

# Build the image
docker build -t chainreactionacr.azurecr.io/socket-server:latest .

# Push to ACR
docker push chainreactionacr.azurecr.io/socket-server:latest
```

### 4. Create Container Apps Environment
```bash
# Install Container Apps extension
az extension add --name containerapp --upgrade

# Create the environment
az containerapp env create \
  --name chainreaction-env \
  --resource-group chainreaction-rg \
  --location eastus
```

### 5. Create Container App
```bash
# Get ACR credentials
ACR_USERNAME=$(az acr credential show --name chainreactionacr --query username -o tsv)
ACR_PASSWORD=$(az acr credential show --name chainreactionacr --query passwords[0].value -o tsv)

# Create the container app
az containerapp create \
  --name socket-server \
  --resource-group chainreaction-rg \
  --environment chainreaction-env \
  --image chainreactionacr.azurecr.io/socket-server:latest \
  --registry-server chainreactionacr.azurecr.io \
  --registry-username $ACR_USERNAME \
  --registry-password $ACR_PASSWORD \
  --target-port 3001 \
  --ingress external \
  --min-replicas 1 \
  --max-replicas 5 \
  --cpu 1.0 \
  --memory 2.0Gi \
  --env-vars \
    SOCKET_PORT=3001 \
    CLIENT_URL="https://your-nextjs-app.azurewebsites.net"
```

### 6. Get the Application URL
```bash
az containerapp show \
  --name socket-server \
  --resource-group chainreaction-rg \
  --query properties.configuration.ingress.fqdn -o tsv
```

## Configuration

### Environment Variables

Update these environment variables based on your setup:

- **SOCKET_PORT**: Port the server listens on (default: 3001)
- **CLIENT_URL**: URL of your Next.js application (for CORS configuration)

### Update Environment Variables

```bash
az containerapp update \
  --name socket-server \
  --resource-group chainreaction-rg \
  --set-env-vars \
    CLIENT_URL="https://your-actual-nextjs-url.com"
```

### Scaling Configuration

The default configuration uses:
- **Min Replicas**: 1
- **Max Replicas**: 5
- **CPU**: 1.0
- **Memory**: 2.0Gi

To update scaling:
```bash
az containerapp update \
  --name socket-server \
  --resource-group chainreaction-rg \
  --min-replicas 2 \
  --max-replicas 10 \
  --cpu 2.0 \
  --memory 4.0Gi
```

## Updating the Deployment

When you make changes to the code:

1. **Rebuild and push the image**:
   ```bash
   docker build -t chainreactionacr.azurecr.io/socket-server:latest .
   docker push chainreactionacr.azurecr.io/socket-server:latest
   ```

2. **Update the container app**:
   ```bash
   az containerapp update \
     --name socket-server \
     --resource-group chainreaction-rg \
     --image chainreactionacr.azurecr.io/socket-server:latest
   ```

## Monitoring

### View Logs
```bash
az containerapp logs show \
  --name socket-server \
  --resource-group chainreaction-rg \
  --follow
```

### Check Health
The container includes a health check endpoint at `/health`. You can test it:
```bash
curl https://your-container-app-url/health
```

## Troubleshooting

### Common Issues

1. **CORS errors**: Make sure `CLIENT_URL` matches your Next.js app URL exactly
2. **Connection refused**: Verify the port (3001) and ingress configuration
3. **Image pull errors**: Check ACR credentials and permissions
4. **WebSocket connection fails**: Ensure ingress is set to `external` and protocol is HTTP/HTTPS

### View Container App Status
```bash
az containerapp show \
  --name socket-server \
  --resource-group chainreaction-rg \
  --query properties.provisioningState
```

### Check Replica Status
```bash
az containerapp replica list \
  --name socket-server \
  --resource-group chainreaction-rg
```

## Cleanup

To remove all resources:
```bash
az group delete --name chainreaction-rg --yes
```

## Cost Considerations

- **Azure Container Apps**: Pay-per-use pricing based on CPU and memory
- **Azure Container Registry**: Basic tier includes 10GB storage
- Consider using Azure Container Apps Consumption plan for cost-effective scaling

## Security Notes

1. **Update CLIENT_URL** to match your production Next.js domain
2. Consider using Azure Key Vault for sensitive environment variables
3. Enable Azure Monitor for logging and metrics
4. Configure network restrictions if needed

## Next Steps

1. Update your Next.js application to connect to the deployed socket-server URL
2. Configure SSL/TLS certificates if using custom domains
3. Set up monitoring and alerting
4. Configure auto-scaling based on metrics


