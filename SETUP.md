# Autodesk File Explorer Setup

This is a Nuxt 4 application that creates a file browser interface for the Autodesk Data Management API.

## Features

- **Login Page**: OAuth authentication with Autodesk
- **File Browser**: Two-panel interface with folder tree (left) and file list (right)
- **Responsive Design**: Built with Tailwind CSS
- **Type Safety**: Full TypeScript support

## Prerequisites

1. Autodesk Developer Account
2. Node.js 18+ and npm
3. Autodesk App registered at https://aps.autodesk.com/myapps/

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Autodesk API

1. Go to https://aps.autodesk.com/myapps/
2. Create a new app or use an existing one
3. Copy your Client ID
4. Add `http://localhost:3000/callback` to your app's callback URLs

### 3. Environment Configuration

Create a `.env` file in the root directory:

```env
AUTODESK_CLIENT_ID=your_autodesk_client_id_here
AUTODESK_CLIENT_SECRET=your_autodesk_client_secret_here
AUTODESK_REDIRECT_URI=http://localhost:3000/callback
```

**⚠️ Important Security Note**: The client secret is now handled securely on the server-side. Never expose your client secret in frontend code.

### 4. Run Development Server

```bash
npm run dev
```

Navigate to `http://localhost:3000` and you should see the login page.

## Project Structure

```
app/
├── composables/
│   ├── useAuth.ts          # Authentication logic
│   └── useAutodeskData.ts  # Autodesk API integration
├── components/
│   ├── FolderTree.vue      # Left panel folder tree
│   ├── FolderTreeNode.vue  # Recursive folder node
│   └── FileList.vue        # Right panel file list
├── pages/
│   ├── index.vue           # Main file browser page
│   ├── login.vue           # Login page
│   └── callback.vue        # OAuth callback handler
└── app.vue                 # Root component
```

## Important Notes

### Real API Integration ✅
The application now uses the real Autodesk Data Management API:

- **Secure Authentication**: OAuth flow with server-side token exchange
- **Real Data**: Fetches actual hubs, projects, folders, and files from Autodesk
- **Token Management**: Automatic token refresh and secure storage
- **Error Handling**: Proper API error handling and retry logic

### Authentication Flow
1. User clicks "Connect to Autodesk" → redirects to Autodesk OAuth
2. User authorizes → Autodesk redirects back with authorization code
3. Server exchanges code for access token (client secret stays secure)
4. Application stores tokens and fetches user profile
5. Automatic token refresh when needed

## Troubleshooting

### Common Issues

1. **"Client ID not configured"**: Make sure your `.env` file exists and contains the correct `AUTODESK_CLIENT_ID`

2. **Authentication fails**: Verify your callback URL is correctly configured in your Autodesk app settings

3. **CORS errors**: Ensure your app's allowed origins include your development URL

### Development Tips

- Use browser dev tools to inspect network requests
- Check the console for any JavaScript errors
- Verify your Autodesk app permissions include the required scopes

## Next Steps

To make this production-ready:

1. Set up a backend API for secure token handling
2. Implement real Autodesk API calls
3. Add file upload/download functionality
4. Implement user permission checking
5. Add comprehensive error handling
6. Set up proper deployment configuration

## Resources

- [Autodesk Platform Services Documentation](https://aps.autodesk.com/en/docs/)
- [Data Management API Guide](https://aps.autodesk.com/en/docs/data/v2/developers_guide/overview/)
- [Nuxt 4 Documentation](https://nuxt.com/docs)