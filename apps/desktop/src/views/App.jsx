import { Routes, Route} from "react-router";
import ScrollToTop from '../components/function/ScrollToTop.jsx'
import MainWindow from '../pages/MainWindow.jsx'
import Dashboard from '../routes/mainpage/dashboard/Dashboard.jsx'
import Launch from '../routes/mainpage/Launch.jsx'
import RemoteExplorer from '../routes/mainpage/RemoteExplorer.jsx'
import '../styles/App.scss'
function App() {
	return (
		<div className="App">
			<div className="app_routes">
				<ScrollToTop />
				<Routes>
					<Route path="/" element={<MainWindow />}>
						<Route index element={<Dashboard />} />
						<Route path="dashboard" element={<Dashboard />}/>
						<Route path="launch" element={<Launch />}/>
						<Route path="remote-explorer" element={<RemoteExplorer />}/>
					</Route>
				</Routes>
			</div>
		</div>
	)
}
export default App
