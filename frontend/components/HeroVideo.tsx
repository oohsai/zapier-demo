import { Feature } from "./Feature"

export const HeroVideo = () => {
    return <div className="bg-[#E6F1ED] p-8">
        <div className="grid md:grid-cols-3 max-w-screen-lg mx-auto text-center">
            <Feature title="Trigger" subtitle="Each zap has its own webhook URL."></Feature>
            <Feature title="Template" subtitle="Use {field} to insert values from the request."></Feature>
            <Feature title="Run" subtitle="Kafka and a worker run the actions in order."></Feature>
        </div>
    </div>
}
