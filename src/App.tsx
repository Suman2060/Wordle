import { useState } from 'react';
import GameComponent from './components/Game/Game';
import Home from './components/Home/Home'
function App() {

const [currentScreen,setCurrentScreen] = useState<"home" | "game">("home")





if (currentScreen === "home"){
  return(
    <Home 
    onStartGame={() => setCurrentScreen("game")}/>
  )
}else{
  return(
  <GameComponent />
   
  )
}

}

export default App;
