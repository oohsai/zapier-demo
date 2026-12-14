"use client"
import { PrimaryButton } from './buttons/PrimaryButton'
import { useRouter } from 'next/navigation';

const steps = [
    ["1. Webhook", "POST { \"email\": \"ada@example.com\" }"],
    ["2. Email", "To: {email}"],
    ["3. Send SOL", "0.05 SOL on devnet"],
];

export const Hero = () => {
    const router = useRouter();
    return <div className="grid md:grid-cols-2 gap-8 p-8 max-w-screen-lg mx-auto items-center">
        <div>
            <h1 className='text-5xl tracking-tighter font-extrabold pb-4'>
                One request. Every step.
            </h1>
            <p className='text-xl pb-6'>
                Hookline turns a webhook into a list of actions that run in order.
            </p>
            <div className='max-w-64'>
                <PrimaryButton size="big" onClick={() => {
                    router.push("/signup");
                }}>Start free with email</PrimaryButton>
            </div>
        </div>
        <ol className='space-y-3'>
            {steps.map(([title, detail]) => <li key={title} className='border border-black rounded-lg bg-white p-4'>
                <div className='font-bold'>{title}</div>
                <code className='text-sm text-neutral-600'>{detail}</code>
            </li>)}
        </ol>
    </div>
}
