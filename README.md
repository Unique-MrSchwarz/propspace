# PropSpace 🏡

PropSpace is a real-time full-stack property listing web application where users can list, view, update, and delete properties for rent or sale. It features secure JWT user authentication, dynamic search filters, a user dashboard to manage personal property portfolios, and profile account configuration settings.

---

## 🚀 Quick Start & Run Instructions

### ⚠️ IMPORTANT: PowerShell Execution Policy on Windows
If you get a `SecurityError: File cannot be loaded because running scripts is disabled` when running `npm`, this is due to your Windows PowerShell Execution Policy. 

To run commands successfully:
1. **Use `.cmd` suffix**: Run `npm.cmd` instead of `npm`. For example, `npm.cmd run dev`.
2. **Or run inside CMD (Command Prompt)**: Switch your shell from PowerShell to Command Prompt (`cmd.exe`), where `npm run dev` works natively.
3. **Or enable script execution in PowerShell** (requires administrator privileges):
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

---

### Step 1: Install Dependencies
Run the installation script in the root directory (this installs dependencies for the root monorepo, backend, and frontend folders):
```bash
npm.cmd run install-all
# Or if you are using standard Command Prompt (cmd):
npm run install-all
```

### Step 2: Start the Servers
You can run both the frontend (Vite React on port 3000) and backend (Express on port 5000) simultaneously:
```bash
npm.cmd run dev
# Or inside Command Prompt:
npm run dev
```

If you prefer to start them in separate terminal instances:
- **Backend Service (Port 5000)**:
  ```bash
  cd backend
  npm.cmd run dev
  ```
- **Frontend App (Port 3000)**:
  ```bash
  cd frontend
  npm.cmd run dev
  ```

---

## 🛠️ Tech Stack & Architecture

### Backend:
- **Core**: Node.js & Express
- **Database**: MongoDB & Mongoose. 
  - Defaults to local: `mongodb://127.0.0.1:27017/propspace`.
  - Configurable using the `MONGODB_URI` environment variable in `backend/.env`.
- **Authentication**: Salted and hashed passwords (`bcryptjs`) & JSON Web Tokens (`jsonwebtoken`).
- **Layers**:
  - **Routes Layer**: Handles parameter parsing, middleware routing, and request validation.
  - **Controller Layer**: Encapsulates business validation rules, authorization logic, and CRUD.
  - **Data Layer (Models)**: Direct model interfacing (`User.js` & `Property.js`).

### Frontend:
- **Core**: React (built with Vite for high speed compile/assembly).
- **Styling**: Premium custom Vanilla CSS matching the requested **Blue and White** color theme. Uses clean gradient panels, hover micro-animations, responsive layout adjustments, and glassmorphic cards.
- **Routing**: `react-router-dom` with protected route guards to redirect unauthenticated requests to `/login`.
- **State Management**: React Context (`AuthContext.jsx`) managing JWT validation, session status caching in localStorage, and memory lifecycle cleanups.
- **Modularity**: Fully reusable blocks like `PropertyCard`, `FilterSidebar`, `InputField`, and `Toast`.

---

## 🔒 Verification & Quality Metrics

- **RESTful Compliance**: API routes are semantic and structure-safe:
  - `POST /api/auth/register` (Register)
  - `POST /api/auth/login` (Login)
  - `GET /api/users/profile` (Get profile configurations)
  - `PUT /api/users/profile` (Save profile name, contact phone, avatar link)
  - `PUT /api/users/profile/password` (Update current account password by checking current first)
  - `GET /api/properties` (Public listing feed with price boundary and location searches)
  - `GET /api/properties/my-listings` (Private authenticated feed of author listings)
  - `GET /api/properties/:id` (Fetch single listing info)
  - `POST /api/properties` (Authenticated creation of listings)
  - `PUT /api/properties/:id` (Author-locked updates, 403 Forbidden for cross-user modifications)
  - `DELETE /api/properties/:id` (Author-locked deletions, 403 Forbidden for cross-user modifications)

- **UX Edge States**: Handles all states gracefully:
  - Displays a clean spinner indicator during database `Loading...` states.
  - Shows custom illustration screens for `Empty Results` matches.
  - Returns informative warning alerts and toast elements on network `Errors` without breaking layouts.

---

## 📤 Publishing to GitHub

To submit your project:
1. Create a **new public repository** on your GitHub account.
2. Link the local repository to your remote GitHub:
   ```bash
   git remote add origin <your-github-repo-url>
   git branch -M main
   git push -u origin main
   ```
3. Copy your repository link.
4. Submit the URL and required personal details in the project form: https://forms.gle/iNVWSozYFX2BoKqaA
