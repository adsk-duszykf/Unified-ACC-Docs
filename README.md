# Autodesk File Explorer

A modern web application built with Nuxt 4 that provides an intuitive interface to browse and explore files from your Autodesk account.

![Autodesk File Explorer](https://img.shields.io/badge/Autodesk-File%20Explorer-FFFF00?style=for-the-badge&logo=autodesk&logoColor=black)

## ✨ Features

- 🔐 **Secure Authentication** - OAuth integration with Autodesk Platform Services
- 📁 **File Explorer** - Intuitive tree view and file list interface
- 🔄 **Auto Token Refresh** - Seamless session management
- 📱 **Responsive Design** - Works on desktop and mobile devices
- ⚡ **Real-time Loading** - Dynamic content loading with proper state management
- 🛡️ **Type Safety** - Full TypeScript implementation

## 🏗️ Architecture

- **Frontend**: Nuxt 4 with Vue 3 and TypeScript
- **Styling**: Tailwind CSS
- **Authentication**: OAuth 2.0 with Autodesk Platform Services
- **API Integration**: Autodesk Data Management API
- **State Management**: Nuxt composables and useState

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- NPM or your preferred package manager
- Autodesk Developer Account

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd file-explorer
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env` file in the root directory:

   ```bash
   # Autodesk App Configuration
   AUTODESK_CLIENT_ID=your_client_id_here
   AUTODESK_CLIENT_SECRET=your_client_secret_here
   AUTODESK_REDIRECT_URI=http://localhost:3000/callback
   ```

4. **Start development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## ⚙️ Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `AUTODESK_CLIENT_ID` | Your Autodesk app client ID | ✅ |
| `AUTODESK_CLIENT_SECRET` | Your Autodesk app client secret | ✅ |
| `AUTODESK_REDIRECT_URI` | OAuth callback URL | ✅ |

### Getting Autodesk Credentials

1. Visit the [Autodesk Developer Portal](https://aps.autodesk.com/)
2. Create a new app or use an existing one
3. Configure the callback URL: `http://localhost:3000/callback`
4. Copy your Client ID and Client Secret to the `.env` file

## 🔐 Authentication Flow

1. **Login** - User clicks "Connect to Autodesk"
2. **OAuth Redirect** - Redirected to Autodesk authorization server
3. **Authorization** - User grants permissions
4. **Callback** - Autodesk redirects back with authorization code
5. **Token Exchange** - Server exchanges code for access/refresh tokens
6. **Profile Fetch** - Retrieve user profile information
7. **Session Storage** - Tokens stored securely with auto-refresh

## 📁 Project Structure

```
file-explorer/
├── app/
│   ├── components/          # Vue components
│   │   ├── FileList.vue     # File listing component
│   │   ├── FolderTree.vue   # Folder tree navigation
│   │   └── FolderTreeNode.vue
│   ├── composables/         # Nuxt composables
│   │   ├── useAuth.ts       # Authentication logic
│   │   └── useAutodeskData.ts # API data fetching
│   ├── middleware/          # Route middleware
│   │   └── auth.global.ts   # Global auth protection
│   ├── pages/               # Route pages
│   │   ├── index.vue        # Main application
│   │   ├── login.vue        # Login page
│   │   └── callback.vue     # OAuth callback
│   └── plugins/             # Nuxt plugins
│       └── auth.client.ts   # Auth initialization
├── server/
│   └── api/auth/            # Server API endpoints
│       ├── token.post.ts    # Token exchange
│       └── refresh.post.ts  # Token refresh
└── public/                  # Static assets
```

## 🛠️ Development

### Available Scripts

```bash
# Start development server
npm run dev

# Type checking
npm run typecheck

# Build for production
npm run build

# Preview production build
npm run preview

# Linting
npm run lint
```

### Development Guidelines

- Follow TypeScript best practices
- Use Nuxt composables for state management
- Ensure proper error handling
- Add loading states for API calls

## 🔧 API Integration

The application integrates with several Autodesk Platform Services:

- **Authentication API** - OAuth token management
- **User Profile API** - User information retrieval  
- **Data Management API** - File and folder operations
- **Project API** - Project and hub listing

## 📝 Features Roadmap

- [ ] File download functionality
- [ ] File upload support
- [ ] File preview capabilities
- [ ] Search and filtering
- [ ] Bulk operations
- [ ] Sharing and permissions
- [ ] File version history

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Ensure tests pass and types check
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:

1. Check the [Autodesk Platform Services Documentation](https://aps.autodesk.com/en/docs/)
2. Review the [Nuxt 4 Documentation](https://nuxt.com/docs)
3. Open an issue in this repository

---

Built with ❤️ using [Nuxt 4](https://nuxt.com/) and [Autodesk Platform Services](https://aps.autodesk.com/)
