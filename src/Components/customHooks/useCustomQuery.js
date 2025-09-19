
import { useQuery } from '@tanstack/react-query';


export const useCustomQuery = (id, options , url) => { 
    const queryOptions = {
	    enabled: !!id,
        ...options,
    };

    return useQuery({
	queryKey:[id],
	queryFn:async () => {
        const response = await fetch(url)
        return (await response.json())
     },
     ...queryOptions
    });
};