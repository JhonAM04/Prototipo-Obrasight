import {Outlet} from 'react-router-dom'
import Layout from '../../Shared/Layout/PageLayout'

const SideBarOutlet = () => {
  return (
    <Layout>
        <Outlet/>
    </Layout>
  )
}

export default SideBarOutlet