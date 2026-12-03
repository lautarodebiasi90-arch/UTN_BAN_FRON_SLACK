import React from 'react'
import { Route, Routes } from 'react-router'
import HomeScreeen from './screens/HomeScreen/HomeScreeen'
import LoginScreen from './screens/LoginScreen/LoginScreen'
import RegisterScreen from './screens/RegisterScreen/RegisterScreen'
import VerifyEmailScreen from './screens/VerifyEmailScreen/VerifyEmailScreen'
import ResendEmailVerificationScreen from './screens/ResendEmailVerificationScreen/ResendEmailVerificationSreen'
import AuthMiddleware from './Middlewares/AuthMiddleware'
import { WorkspaceProvider } from './Contexts/WorkspaceContext'
import WorkspaceScreen from './screens/WorkspaceScreen/WorkspaceScreen'
import CreateWorkspaceScreen from './screens/CreateWorkspaceScreen/CreateWorkspaceScreen'

const App = () => {
  return (
    <Routes>
      <Route element={<AuthMiddleware/>}>

        <Route 
          path='/' 
          element={<HomeScreeen/>}
        />
        <Route 
          path='/home' 
          element={<HomeScreeen/>}
        />

        <Route
          path='/workspaces/new'
          element={<CreateWorkspaceScreen/>}
        />

        <Route
          path='/workspace/:workspace_id'
          element={
            <WorkspaceProvider>
              <WorkspaceScreen/>
            </WorkspaceProvider>
          }
        />

      </Route>
      <Route path='/login' element={<LoginScreen/>}/>
      <Route path='/register' element={<RegisterScreen/>} />
      <Route path='/verify-email' element={<VerifyEmailScreen/>} />
      <Route path='/resend-email-verification' element={<ResendEmailVerificationScreen/>} />
    </Routes>
  )
}


export default App