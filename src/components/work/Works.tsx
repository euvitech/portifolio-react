import { useEffect, useState, type MouseEvent } from "react";
import { projectsData, type Projeto } from "./Data";
import { projectsNav } from "./Data";
import WorkItems from './WorkItems'

const Works = () => {
    const[item, setItem] = useState({ name: 'Todos' });
    const[projects, setProjects] = useState<Projeto[]>([]);
    const[active, setActive] = useState(0);

    useEffect(() => {
        if(item.name == "Todos") {
            setProjects(projectsData);
        } else {
            const newProjects = projectsData.filter((project) => {
                return project.category === item.name
            })
            setProjects(newProjects)
        }
    }, [item])

    const handleClick = (e: MouseEvent<HTMLSpanElement>, index: number) => {
        setItem({name: e.currentTarget.textContent ?? ""})
        setActive(index)
    }
    return(
        <div>
            <div className="work__filters">
                {projectsNav.map((item, index) => {
                    return(
                        <span onClick={(e) => {
                            handleClick(e, index)
                            }} className={`${active === index ? 'active-work' : ''} work__item`} key={index}>
                            {item.name}
                        </span>
                    )
                })}
            </div>

            <div className="work__container container grid">
              {projects.map((item) => {
                return <WorkItems item={item} key={item.id} />
              })}
            </div>
        </div>
    
    );

};

export default Works