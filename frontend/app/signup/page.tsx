"use client"
import { Appbar } from "@/components/buttons/Appbar";
import { PrimaryButton } from "@/components/buttons/PrimaryButton";
import { Input } from "@/components/Input";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function Signup() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    return <div>
        <Appbar type="signup" />
        <div className="grid grid-cols-2 p-4 items-center">
            <div>
                <div className="font-bold text-[3vh]">
                Join millions worldwide who automate their work using Zapier.
                </div>
                <div className=" pt-6 space-y-5">
                    <div className="flex items-center gap-2"><Check />Easy setup, no coding required<br></br></div>
                    <div className="flex items-center gap-2"><Check />Free forever for core features <br></br></div>
                    <div className="flex items-center gap-2"><Check />14-day trial of premium features & apps <br></br></div>
                </div>
            </div>
            <div>
                <Input label={"Work Email"} placeholder={"Email"} onChange={ e => {
                    setEmail(e.target.value);
                }} type="text">
                </Input>
                <Input label={"First Name"} placeholder={"John"} onChange={ e => {
                    setName(e.target.value);
                } } type="text">
                </Input>
                <Input label={"Password"} placeholder={"8 characters or more"} onChange={ e => {
                    setPassword(e.target.value);
                } } 
                type="password">
                </Input>
                {error && <div role="alert" className="pt-2 text-red-700">{error}</div>}
                <div className="pt-4">
                    <PrimaryButton onClick={async () => {
                        try {
                            await api.post("/user/signup", { username: email, password, name });
                            router.push("/login");
                        } catch (e) {
                            setError(errorMessage(e));
                        }
                    }} size="big">Get started free</PrimaryButton>
                </div>
            </div>
        </div>
    </div>
}


function Check() {
    return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="size-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" />
  </svg>
  
}