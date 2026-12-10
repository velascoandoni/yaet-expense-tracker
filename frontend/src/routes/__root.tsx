
import { createRootRoute, Outlet, useLoaderData } from '@tanstack/react-router';
import { Provider } from 'react-redux';
import '../App.css';
import '../css/CONSTS/colors.css';
import '../css/Forms.css';
import '../css/Inputs.css';
import '../css/layout/layout.css';
import '../css/Tables.css';

import VerticalMenu from '../my_components/Layout/VerticalMenu';
import { store } from '../redux/store';




export const Route = createRootRoute({
  component: App,
  loader: () => {

    return JSON.parse(localStorage.getItem("user")||"")
  }
})


function App() {
  const user = useLoaderData({ from: '__root__' });

  window.addEventListener('storage', () => {

  });

  return (
    <Provider store={store}>

      <div className='app'>

        <VerticalMenu user={user}/>


        <div className='content'>
          
            <Outlet />
        </div>
      </div>

    </Provider>
  );

}