import React from "react";
import Search from "./components/Search.jsx";
import {useState, useEffect} from "react";
import {useDebounce} from "react-use";
import Spinner from "./components/Spinner.jsx";
import MovieCart from "./components/MovieCart.jsx";
import {getTrendingMovies, updateSearchCount} from "./appwrite.jsx";

const App = () =>{
    const [searchTerm, setSearchTerm] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [movieList, setMovieList] = useState([]);
    const [isLoading, setIsLoading]= useState(false);
    const[debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
    const [trendingMovieList, setTrendingMovieList] = useState([]);
    const API_BASE_URL ="https://api.themoviedb.org/3";
    const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

    const API_OPTIONS={
        method: "GET",
        headers:{
            "Content-Type" :"application/json",
            Authorization: `Bearer ${API_KEY}`
        }
    }
    useDebounce(()=>{setDebouncedSearchTerm(searchTerm)},500,[searchTerm]);
    const fetchMovies = async (query ='') => {
        setIsLoading(true);
        setErrorMessage('');
        try{
            const endpoint =
                query? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
                :`${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
            const response = await fetch(endpoint,API_OPTIONS);

            if(!response.ok){
                throw new Error('error fetching movies');
            }
            const data = await response.json();
            console.log(data.results);
            if(data.response === 'false'){
                setErrorMessage(data.error || "Something went wrong");
                return;
            }
            setMovieList(data.results || []);
            if(query && data.results.length > 0){
                updateSearchCount(query,data.results[0]);
            }

        }catch(e){
            console.log(e);
            setErrorMessage("Error fetching movies...");
        }finally{
            setIsLoading(false);
        }
    }

    const loadTrendingMovieList = async () =>{
        try {
            const movies = await getTrendingMovies();
            setTrendingMovieList(movies);
        }catch(e){
            console.log(e);
        }
    }
    useEffect(()=>{
        fetchMovies(debouncedSearchTerm);
    }, [debouncedSearchTerm]);
    useEffect(() => {
        loadTrendingMovieList()
    }, []);
    return (
        <><main>
            <div className='wrapper'>
                <header className='header'>
                    <img src ='./hero-img.png' alt='Hero Poster'></img>
                    <h1 className='title'> Find Your <span className='text-gradient'>Movie</span>, Sit Back and Enjoy</h1>
                </header>

                {trendingMovieList.length > 0 &&(
                    <section className='trending'>
                        <h2> Trending Movies</h2>
                        <ul>
                            {trendingMovieList.map((movie,index)=>(
                                <li key={movie.$id}>
                                    <p>{index+1}</p>
                                    <img src={movie.poster_url} alt={movie.title}/>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
                <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />

                <section className='all-movies'>
                    <h2 className='mt-[40px]'>All movies</h2>
                    {isLoading?(
                        <Spinner />
                    ):errorMessage?(
                        <p className='text-red-500'>${errorMessage}</p>
                    ):(
                        <ul>
                            {movieList.map((movie) =>(

                                   <MovieCart key ={movie.id} movie= {movie}/>

                            ))}

                        </ul>
                    )}
                </section>
            </div>
        </main>
        </>
    )
}
export default App