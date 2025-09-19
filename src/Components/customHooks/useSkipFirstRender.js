import {useEffect , useRef} from "react";


export const useSkipFirstRender = (callback, dependencies)=>{
     const isMounted = useRef(false);
        useEffect( () => {
            if (!isMounted.current) {
                isMounted.current = true;
                return;
            }
            callback()
        },dependencies);

}
