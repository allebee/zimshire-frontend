"use client"
import { signIn } from "next-auth/react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { BrainCircuit } from "lucide-react"

export default function Login() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    // ZimShire mock credentials defined in auth config: admin / zimshire
    const res = await signIn("credentials", {
      username,
      password,
      redirect: false,
    })
    
    if (res?.error) {
      setError("Invalid credentials")
      setLoading(false)
    } else {
      window.location.href = "/" // hard redirect ensures server components get the session cookie fresh
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#5942E9] relative overflow-hidden">
      {/* Background aesthetics */}
      <div className="absolute inset-0 bg-[#5942E9] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#6D53F4] via-[#5942E9] to-[#4B36D3]" />
      
      <Card className="relative z-10 w-full max-w-md bg-white border border-white/40 shadow-[0_32px_64px_rgba(30,20,90,0.5)] rounded-3xl overflow-hidden p-2">
        <CardHeader className="space-y-3 text-center pb-8 border-b border-slate-100">
          <div className="flex justify-center mb-2">
            <div className="p-4 bg-[#5942E9]/10 rounded-2xl border border-[#5942E9]/20">
              <BrainCircuit className="w-10 h-10 text-[#5942E9]" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight text-slate-900">ZimShire</CardTitle>
          <CardDescription className="text-slate-500 font-medium tracking-wide">Premium AI Investment Research</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4 pt-8">
            <div className="space-y-2">
              <Input
                type="text"
                placeholder="Username (Hint: admin)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-[#5942E9]/50 h-12 rounded-xl font-medium"
                required
              />
            </div>
            <div className="space-y-2">
              <Input
                type="password"
                placeholder="Password (Hint: zimshire)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-[#5942E9]/50 h-12 rounded-xl font-medium"
                required
              />
            </div>
            {error && <p className="text-sm text-red-500 font-bold text-center">{error}</p>}
          </CardContent>
          <CardFooter className="pb-6 pt-2">
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-[#5942E9] text-white hover:bg-[#4B36D3] transition-colors duration-300 rounded-xl font-bold shadow-[0_8px_20px_rgba(89,66,233,0.3)] active:scale-[0.98] text-lg"
            >
              {loading ? "Authenticating..." : "Sign In to ZimShire"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
