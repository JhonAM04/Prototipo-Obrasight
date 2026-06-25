import {Route, Routes} from 'react-router-dom'
import {Elements, Paths} from './Routes'
import SideBarOutlet from './Outlets/SideBarOutlet'

const AppRoutes = () => {
  return (
    <Routes>
        <Route path={Paths.Login} element={<Elements.Login/>} />

        <Route element={<SideBarOutlet/>}>
          <Route path={Paths.Proyectos} element={<Elements.Proyectos/>} />
          <Route path={Paths.Dashboard} element={<Elements.Dashboard/>} />
          <Route path={Paths.Evidencias} element={<Elements.Evidencias/>} />
          <Route path={Paths.AnalisisIA} element={<Elements.AnalisisIA/>} />
        </Route>
    </Routes>
  )
}

export default AppRoutes