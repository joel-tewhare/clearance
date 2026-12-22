import { createRoutesFromElements, Route } from 'react-router'
import CaseFile from './components/CaseFile.tsx'
import CaseList from './components/CaseList.tsx'
import Entrance from './components/Entrance.tsx'
import Layout from './components/Layout.tsx'
import NotFound from './components/NotFound.tsx'
import RequireRole from './components/RequireRole.tsx'
import Workbench from './components/Workbench.tsx'

export default createRoutesFromElements(
  <Route element={<Layout />}>
    <Route index element={<Entrance />} />
    <Route element={<RequireRole needs="developer" />}>
      <Route path="build" element={<Workbench />} />
    </Route>
    <Route element={<RequireRole needs="employee" />}>
      <Route path="cases" element={<CaseList />} />
      <Route path="cases/:id" element={<CaseFile />} />
    </Route>
    <Route path="*" element={<NotFound />} />
  </Route>,
)
