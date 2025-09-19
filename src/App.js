import './App.css';
import PickupLocation from './Components/pages/PickupLocation.js';
import Confirmation from './Components/pages/Confirmation.js';
import StepFormController from './Components/progressBar/StepFormController.js'
import PickupTimeDate from './Components/pages/PickupTimeDate.js';
import Login from './Components/authentication/Login.js';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Logout from './Components/endSession/Logout.js';
import LinkNav from './Components/nav/LinkNav.js'
import ProtectedRoute from './Components/protectedRoute/ProtectedRoute.js';
import Layout from './Components/Layout.js'
import { Provider } from 'react-redux';
import { store, persistor } from './Components/store/store.js';
import { PersistGate } from 'redux-persist/integration/react';
import {BrowserRouter,Routes, Route,} from 'react-router-dom';
// import Home from './Components/pages/Home.js';
// import About from './Components/pages/About.js';
import Contact from './Components/pages/Contact.js';
import { useTranslation } from 'react-i18next';



function App() {
  const { t } = useTranslation();
   const PAGE_STEP = [
    {
      name: t("pickupLocation"),
      Component: () => <PickupLocation />,
    },
    {
      name: t("pickupTime"),
      Component: () => <PickupTimeDate />,
    },
    {
      name: t("confirmAppointment"),
      Component: () => <Confirmation />,
    }
  ];
  const queryClient = new QueryClient()

  return (
    <QueryClientProvider client={queryClient}>
          <Provider store={store}>
            <PersistGate loading={null} persistor={persistor}>
              <BrowserRouter>
                <Routes>
                  <Route path='/' element = {<Layout />}>
                  
                    {/* public */}
                    <Route element = {<LinkNav />}>
                        {/* <Route index element={<Home/>} />
                        <Route path='about' element={<About/>} /> */}
                        <Route index element={<Login/>} />
                        <Route path='contact' element={<Contact/>} />
                        
                    </Route>

                      {/* private  */}
                      <Route element={<ProtectedRoute />} >
                        <Route element={ <Logout /> }>
                          <Route path="appointment"  element={ <StepFormController stepconf={PAGE_STEP}/>}/>
                        </Route>
                      </Route>

                  </Route>
                </Routes>
              </BrowserRouter>
            </PersistGate>
          </Provider>
    </QueryClientProvider>
  );
}

export default App;
