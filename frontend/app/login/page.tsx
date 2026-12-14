"use client"
import { Appbar } from "@/components/buttons/Appbar";
import { PrimaryButton } from "@/components/buttons/PrimaryButton";
import { Input } from "@/components/Input";
import { useRouter } from "next/navigation";
import {  useState } from "react";
import { api, errorMessage } from "@/lib/api";

export default function Login() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    return <div>
        <Appbar type="signin" />
        <div className="grid grid-cols-2 p-4 items-center">
            <div>
                <div className="font-bold text-[3vh]">
                Automate across your teams
                </div>
                <div className=" pt-6">
                    <div>Zapier Enterprise empowers everyone in your business to securely automate their work in minutes, not months—no coding required.</div>
                </div>
            </div>
            <div>
                <Input label={"Email"} placeholder={"Email"} onChange={ e => {setEmail(e.target.value)}} type="text">
                </Input>
                <Input label={"Password"} placeholder={"Password"} onChange={ e =>{setPassword(e.target.value)} } 
                type="password">
                </Input>
                {error && <div role="alert" className="pt-2 text-red-700">{error}</div>}
                <div className="pt-4">
                    <PrimaryButton onClick={async () => {
                        try {
                            const res = await api.post("/user/signin", { username: email, password });
                            localStorage.setItem("token", res.data.token);
                            router.push("/dashboard");
                        } catch (e) {
                            setError(errorMessage(e));
                        }
                    }} size="big">Login</PrimaryButton>
                </div>
            </div>
        </div>
    </div>
}
