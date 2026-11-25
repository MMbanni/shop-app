import { ReactComponentElement } from "react"
import "./ChoiceCard.css"
import { Link } from "react-router-dom"
import { ArrowRight, LucideIcon } from "lucide-react"

type ChoiceCardProps = {
    text:string,
    route: string,
    icon: LucideIcon
}

export function ChoiceCard({text, route, icon: Icon}: ChoiceCardProps) {
    return (
        <Link to={route}>
        <div className="choice-card">
            <Icon className="choice-icon"/>
             <h3> {text}</h3>
            <ArrowRight className="choice-arrow" />
            
        </div>
        </Link>
    
    )
}