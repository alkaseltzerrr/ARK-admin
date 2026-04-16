import { LoginFormPanel } from '../components/auth/LoginFormPanel'
import { LoginHeroPanel } from '../components/auth/LoginHeroPanel'

export default function LoginPage() {
  return (
    <div className="flex h-screen w-full">
      <LoginHeroPanel />
      <LoginFormPanel />
    </div>
  )
}
