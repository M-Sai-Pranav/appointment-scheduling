import {useState ,  useRef, useLayoutEffect} from 'react';
import { useSelector} from "react-redux";



const Stepper = ({stepconf = []}) => {
    const[margin , setMargins] = useState({
        marginLeft:0,
        marginRight:0
    })
    const currentStep = useSelector((state)=>state.process?.currentStep)
    const isComplete = useSelector((state)=>state.process?.isComplete)
    const stepref = useRef([])
    const calculateProgressBarwidth = () =>{
        return ((currentStep  -1 ) / (stepconf.length-1))*100 
    }


    

    useLayoutEffect(()=>{

        setMargins({
            marginLeft: stepref.current[0].offsetWidth / 1.5,
            marginRight: stepref.current[stepconf.length - 1].offsetWidth / 1
        })

    }, [stepref.current]);
    

 const ActiveComponent = stepconf[currentStep -1].Component;
  return (
    <>
        <div className='stepper'>
            {stepconf.map((step , index) =>{
                return (
                    <div
                        key={step.name}
                        ref = {(el) => (stepref.current[index] = el)}
                        className={`step ${
                            currentStep  > index + 1 ||isComplete ? "complete" : ""
                        } ${currentStep  === index + 1 ? "active" : ""}`}
                        >
                        <div className='step-number'>{currentStep  > index + 1 ||isComplete ? <span>&#10003;</span>: index+1}</div>
                        <div className='step-label'>{step.name}</div>
                    </div>
                )
            })}
        </div>

        <div className='progress-bar' style={{width: `calc(100% - ${margin.marginLeft + margin.marginRight}px)`,
         marginLeft: `${margin.marginLeft}px`, marginRight:`${margin.marginRight}px`,
         }}>
            
            <div className='progress' style={{width:`${calculateProgressBarwidth()}%`}}></div>
        </div>

        <ActiveComponent />

    </>
    
  );
};


export default Stepper;
