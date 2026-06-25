import {lazy} from 'react'

export const Elements = {
    Login: lazy(()=> import('../Pages/Login')),
    Proyectos: lazy(()=> import('../Pages/Proyectos')),
    Dashboard: lazy(()=> import('../Pages/Dashboard')),
    Evidencias: lazy(()=> import('../Pages/Evidencias')),
    AnalisisIA: lazy(()=> import('../Pages/AnalisisIA')),
}

export const Paths = {
    Login: '/',
    Proyectos: '/proyectos',
    Dashboard: '/dashboard',
    Evidencias: '/evidencias',
    AnalisisIA: '/analisis-IA',
}