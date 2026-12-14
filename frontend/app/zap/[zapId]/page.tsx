"use client"
import { Appbar } from "@/components/buttons/Appbar";
import { HOOKS_URL } from "@/app/config";
import { api, errorMessage, webhookUrlPath, Zap } from "@/lib/api";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ZapDetail() {
    const { zapId } = useParams<{ zapId: string }>();
    const [zap, setZap] = useState<Zap>();
    const [error, setError] = useState("");

    useEffect(() => {
        api.get(`/zap/${zapId}`)
            .then(res => setZap(res.data.zap))
            .catch(e => setError(errorMessage(e)))
    }, [zapId])

    return <div>
        <Appbar type="logout" />
        <div className="max-w-screen-md mx-auto p-8 space-y-4">
            {error && <div role="alert" className="text-red-700">{error}</div>}
            {zap && <>
                <div className="text-2xl font-bold">{zap.trigger.type.name}</div>
                <div className="break-all">{`${HOOKS_URL}${webhookUrlPath(zap)}`}</div>
                <ol className="list-decimal pl-6 space-y-2">
                    {zap.action.map(a => <li key={a.id}>
                        <div className="font-semibold">{a.type.name}</div>
                        {Object.entries(a.metadata ?? {}).map(([key, value]) => <div key={key}>{key}: {value}</div>)}
                    </li>)}
                </ol>
            </>}
        </div>
    </div>
}
