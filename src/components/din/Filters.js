import React, {useState, useEffect } from 'react';
import { useAllParams, updateParams} from '../../utils/urlHelpers';

function Filters({ onFilterChange }) {
    const currentParams = useAllParams();
    const [group, setGroup] = useState([]);
    const [productTypes, setProductTypes] = useState([]);
    const [searchValue, setSearchValue] = useState('');
    const [loading, setLoading] = useState(true);    

    useEffect( () => {
        const fetchFilterData = async () => {
            try {
                //Данные группы
                const groupResponse = await fetch('https://grygorian.com/wp-json/mm/v1/medialistgroup');
                const groupsData = await groupResponse.json();
                setGroup(groupsData);

                //Типы продуктов
                const typesResponse = await fetch('https://grygorian.com/wp-json/mm/v1/medialistproducttypes');
                const typesData = await typesResponse.json();
                setProductTypes(typesData);

            } catch ( error ){
                console.error('Ошибка загрузки фильтров:', error);
            } finally {
                setLoading(false)
            }
        };
        fetchFilterData();
    }, []);

    // Синхронизация searchValue с URL при загрузке
    useEffect(() => {
        setSearchValue(currentParams.search || '');
    }, [currentParams.search]);

    // ФУНКЦИЯ ДЛЯ ОБНОВЛЕНИЯ ФИЛЬТРОВ СО СБРОСОМ ПАГИНАЦИИ
    const updateFiltersWithResetPagination = (newFilters) => {
        const newParams = updateParams({ 
            ...newFilters,
            pagination_page: '1'  // ← СБРАСЫВАЕМ НА 1-Ю СТРАНИЦУ
        });
        onFilterChange(newParams);
    };

    const handleTypeFilter = (mediaType) => {
        updateFiltersWithResetPagination({ media_type: mediaType });
    };

    const handleGroupFilter = ( group ) => {
        updateFiltersWithResetPagination({ group: group });
    }

    const handleProductTypeFilter = ( product_type ) => {
        updateFiltersWithResetPagination({ product_type: product_type });
    }

    const handleSearchInput = (e) => {
        setSearchValue(e.target.value);
    }

    const handleSearchSubmit = () => {
        updateFiltersWithResetPagination({ search: searchValue });
    }

    const handleSearchKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSearchSubmit();
        }
    }

    const handleSearchClear = () => {
        setSearchValue('');
        updateFiltersWithResetPagination({ search: '' });
    }

    if ( loading ){
        return <div className="metagallery-filters">Загрузка фильтров...</div>;
    }

    return(
        <div className="metagallery-filters">
            <div className="metagallery-filter-block">
                <p className="metagallery-filter-block__title">By type:</p>
                <div className="metagallery-filter">
                    <button 
                        className={`metagallery-filter__filter-toggler ${!currentParams.media_type ? 'active' : ''}`}
                        onClick={() => handleTypeFilter('')}
                    >
                        All
                    </button>
                    
                    <button 
                        className={`metagallery-filter__filter-toggler ${currentParams.media_type === 'image' ? 'active' : ''}`}
                        onClick={() => handleTypeFilter('image')}
                    >
                        Image
                    </button>
                    
                    <button 
                        className={`metagallery-filter__filter-toggler ${currentParams.media_type === 'video' ? 'active' : ''}`}
                        onClick={() => handleTypeFilter('video')}
                    >
                        Video
                    </button>
                </div>
            </div>

            <div className="metagallery-filter-block">
                <p className="metagallery-filter-block__title">By product type:</p>
                <div className="metagallery-filter">
                    <button 
                        className={`metagallery-filter__filter-toggler ${!currentParams.product_type ? 'active' : ''}`}
                        onClick={ () => handleProductTypeFilter('') }
                    >
                        All
                    </button>

                    {
                        productTypes.map(type => (
                            <button 
                                key={type.id || type.slug}
                                className={`metagallery-filter__filter-toggler ${currentParams.product_type === type.slug ? 'active' : ''}`}
                                onClick={() => handleProductTypeFilter(type.slug)}
                            >
                                {type.name}
                            </button>
                        ))
                    }
                </div>
            </div>

            <div className="metagallery-filter-block">
                <p className="metagallery-filter-block__title">By group:</p>
                <div className="metagallery-filter">
                    <button
                        className={`metagallery-filter__filter-toggler ${!currentParams.group ? 'active': ''}`}
                        onClick={ () => handleGroupFilter('') }
                    >
                        All
                    </button>

                    {
                        group.map( group => (
                            <button
                                key={group.id || group.slug}
                                className={`metagallery-filter__filter-toggler ${currentParams.group === group.slug ? 'active' : '' }`}
                                onClick={() => {handleGroupFilter( group.slug )}}
                            >
                                { group.name }
                            </button>
                        ))
                    }
                </div>
            </div>

            <div className="metagallery-filter-block">
                <p className="metagallery-filter-block__title">Search:</p>
                <div className="metagallery-filter-block__input-wrap">
                    <input 
                        name='search' 
                        placeholder='Search in alt-tags, caption, categories' 
                        className='metagallery-filter-block__input'
                        value={searchValue}
                        onChange={handleSearchInput}
                        onKeyPress={handleSearchKeyPress}
                    />
                    {searchValue && (
                        <button 
                            className='metagallery-filter-block__input-reset'
                            onClick={handleSearchClear}
                        >
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path fillRule="evenodd" clipRule="evenodd" d="M0.146227 0.146227C0.239977 0.0525929 0.36706 0 0.49956 0C0.63206 0 0.759143 0.0525929 0.852894 0.146227L8.85289 8.14623C8.90202 8.192 8.94142 8.2472 8.96875 8.30853C8.99608 8.36987 9.01077 8.43608 9.01195 8.50321C9.01314 8.57035 9.00079 8.63703 8.97564 8.69929C8.95049 8.76155 8.91306 8.81811 8.86559 8.86559C8.81811 8.91306 8.76155 8.95049 8.69929 8.97564C8.63703 9.00079 8.57035 9.01314 8.50321 9.01195C8.43608 9.01077 8.36987 8.99608 8.30853 8.96875C8.2472 8.94142 8.192 8.90202 8.14623 8.85289L0.146227 0.852894C0.0525929 0.759143 0 0.63206 0 0.49956C0 0.36706 0.0525929 0.239977 0.146227 0.146227Z" fill="#121212"></path>
                                <path fillRule="evenodd" clipRule="evenodd" d="M8.85258 0.146227C8.94621 0.239977 8.99881 0.36706 8.99881 0.49956C8.99881 0.63206 8.94621 0.759143 8.85258 0.852894L0.85258 8.85289C0.757797 8.94121 0.632432 8.9893 0.502898 8.98701C0.373364 8.98472 0.249774 8.93225 0.158165 8.84064C0.0665566 8.74903 0.0140821 8.62544 0.0117966 8.49591C0.00951117 8.36637 0.0575931 8.24101 0.145913 8.14623L8.14591 0.146227C8.23966 0.0525929 8.36675 0 8.49925 0C8.63175 0 8.75883 0.0525929 8.85258 0.146227Z" fill="#121212"></path>
                            </svg>
                        </button>
                    )}
                </div>
                <button 
                    className="metagallery-search-button"
                    onClick={handleSearchSubmit}
                >
                    Search
                </button>
            </div>
        </div>
    );
}

export default Filters;