import { useActionState } from "react"
import {z, ZodError} from "zod"
import { AxiosError } from "axios"
import { api } from "../services/api"
import { useAuth } from "../hooks/useAuth"
import { Input } from "../components/Input"
import { Button } from "../components/Button"

const signinSchema = z.object({
    email: z.string().email({message: "Email inválido"}),
    password: z.string().trim().min(6, {message: "Informe a senha correta"})
})

export function SignIn(){
    const [state, formAction, isLoading] = useActionState(signIn, null)

    const auth = useAuth()

    async function signIn( _: any,formData: FormData){
        try {
            const data = signinSchema.parse({ 
                email: formData.get("email"),
                password: formData.get("password"),
            })

            const response = await api.post("/sessions", data)
            auth.save(response.data)

        } catch (error) {
            console.log(error)

            if(error instanceof ZodError){
                return { message: error.issues[0].message}
            }

            if(error instanceof AxiosError){
                return {message: error.response?.data.message}
            }

            return {message: "Não foi possível realizar o Login"}
        }
        
    }

    return <form action={formAction} className="w-full flex flex-col gap-4">
        <Input name="email" required legend="Email" type="email" placeholder="Digite seu email" />

        <Input name="password" required legend="Senha" type="password" placeholder="Digite a senha" />

        <p className="text-sm text-red-600 text-center my-4 font-medium">
            {state?.message}
        </p>

        <Button type="submit" isLoading={isLoading}>Entrar</Button>

        <a href="/signup" className="text-sm font-semibold text-gray-100 mt-4 mb-4 text-center hover:text-green-800 transition ease-linear">
            Criar conta
        </a>
    </form>
}