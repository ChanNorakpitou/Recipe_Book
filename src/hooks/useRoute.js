import { useState, useEffect } from "react";

function getCurrentRoute() {
    return window.location.hash.replace(/^#/, "") || "/discover";
}

export default function useRoute() {
    const [route, setRoute] = useState(getCurrentRoute);

    useEffect(() => {
        function handleRouteChange() {
            setRoute(getCurrentRoute());
        }

        window.addEventListener("hashchange", handleRouteChange);

        return () => {
            window.removeEventListener("hashchange", handleRouteChange);
        };
    }, []);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [route]);

    return route;
}