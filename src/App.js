import React, { useState } from 'react';
import { useAllParams } from './utils/urlHelpers';
import Title from './components/static/Title';
import Filters from './components/din/Filters';
import MetaMediaList from './components/din/MetaMediaList';

function App() {
    const [filters, setFilters] = useState(useAllParams());

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
    };

    return (
        <div className="metagallery-container">
            <div className="metagallery-container__inner">
                <Title />
                <Filters onFilterChange={handleFilterChange} />
                <MetaMediaList 
                    filters={filters} 
                    onFiltersChange={handleFilterChange} 
                />
            </div>
        </div>
    );
}

export default App;