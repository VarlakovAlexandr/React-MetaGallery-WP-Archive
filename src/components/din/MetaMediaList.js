import React, { useState, useEffect } from 'react';
import { useAllParams, FILTER_PARAMS, updateParams } from '../../utils/urlHelpers';
import MetaMediaCard from './MetaMediaCard';

function MetaMediaList({ filters, onFiltersChange }) {
    const [loading, setLoading] = useState(true);
    const [posts, setPosts] = useState([]);
    const [pagination, setPagination] = useState({
        current_page: 1,
        per_page: 20,
        total_posts: 0,
        total_pages: 0,
        has_next: false,
        has_prev: false
    });
    const [gotoPage, setGotoPage] = useState(''); // состояние для input
    
    const currentParams = useAllParams();

    useEffect(() => {
        console.log('Параметры изменились:', currentParams);
        fetchCustomData(currentParams);
    }, [
        currentParams.media_type, 
        currentParams.group, 
        currentParams.product_type,
        currentParams.search,
        currentParams.pagination_page
    ]);

    // Синхронизация input с текущей страницей
    useEffect(() => {
        setGotoPage(pagination.current_page.toString());
    }, [pagination.current_page]);

    const fetchCustomData = async (params = {}) => {
        setLoading(true);
            
        try {
            const url = new URL('https://grygorian.com/wp-json/mm/v1/medialist/');
            
            // Добавляем параметры в запрос
            Object.keys(params).forEach(key => {
                if (params[key] && params[key] !== FILTER_PARAMS[key]) {
                    url.searchParams.append(key, params[key]);
                }
            });
            
            console.log('URL запроса:', url.toString());
            
            const response = await fetch(url);
            if (!response.ok) throw new Error('Network error');
            
            const data = await response.json();
            console.log('Ответ от API:', data);
            
            // ЕСЛИ НОВАЯ СТРУКТУРА С ПАГИНАЦИЕЙ
            if (data.posts && data.pagination) {
                console.log('Новая структура с пагинацией');
                setPosts(data.posts);
                setPagination(data.pagination);
            } else {
                // СТАРАЯ СТРУКТУРА - БЕЗ ПАГИНАЦИИ
                console.log('Старая структура без пагинации');
                setPosts(data);
                setPagination({
                    current_page: 1,
                    per_page: 20,
                    total_posts: data.length,
                    total_pages: 1,
                    has_next: false,
                    has_prev: false
                });
            }
            
        } catch (err) {
            console.error('Ошибка:', err);
            // Fallback данные
            const fallbackData = [
                // твой существующий fallback
            ];
            setPosts(fallbackData);
            setPagination({
                current_page: 1,
                per_page: 20,
                total_posts: fallbackData.length,
                total_pages: 1,
                has_next: false,
                has_prev: false
            });
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (newPage) => {
        console.log('Смена страницы на:', newPage);
        const newParams = updateParams({ pagination_page: newPage });
        onFiltersChange(newParams);
    };

    const handleGotoInputChange = (e) => {
        const value = e.target.value;
        // Разрешаем только цифры и пустую строку
        if (value === '' || /^\d+$/.test(value)) {
            setGotoPage(value);
        }
    };

    const handleGotoSubmit = () => {
        if (!gotoPage) return;
        
        const pageNum = parseInt(gotoPage);
        
        // Проверяем границы
        if (pageNum < 1) {
            setGotoPage('1');
            handlePageChange(1);
        } else if (pageNum > pagination.total_pages) {
            setGotoPage(pagination.total_pages.toString());
            handlePageChange(pagination.total_pages);
        } else {
            handlePageChange(pageNum);
        }
    };

    const handleGotoKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleGotoSubmit();
        }
    };

    const handleMediaRemove = (removedId) => {
        // Удаляем пост из состояния
        setPosts(prevPosts => prevPosts.filter(post => post.id !== removedId));
        
        // Обновляем пагинацию
        setPagination(prevPagination => ({
            ...prevPagination,
            total_posts: prevPagination.total_posts - 1,
            total_pages: Math.ceil((prevPagination.total_posts - 1) / prevPagination.per_page)
        }));
        
        // Если на странице не осталось постов и это не первая страница - переходим на предыдущую
        if (posts.length === 1 && pagination.current_page > 1) {
            handlePageChange(pagination.current_page - 1);
        }
    };

    return(
        <>
            <div className="metagallery-archive-list">
                {loading ? (
                    <p>Загрузка...</p>
                ) : (
                    posts.map(post => (
                        <MetaMediaCard 
                            key={post.id}
                            post={post}
                            onMediaRemove={handleMediaRemove}
                        />
                    ))

                    
                )}
            </div>

            {/* ПАГИНАЦИЯ */}
            {!loading && pagination.total_pages > 1 && (
                <div className="metagallery-pagination">
                    <div className='metagallery-pagination__btn-wrap'>
                        <button 
                            onClick={() => handlePageChange(pagination.current_page - 1)}
                            disabled={!pagination.has_prev}
                            className="metagallery-pagination__prev"
                        >
                            &lt;
                        </button>

                        <span className="metagallery-pagination__info">
                            Страница {pagination.current_page} из {pagination.total_pages}
                        </span>

                        <button 
                            onClick={() => handlePageChange(pagination.current_page + 1)}
                            disabled={!pagination.has_next}
                            className="metagallery-pagination__next"
                        >
                            &gt;
                        </button>
                    </div>
                    

                    <div className="goto-container">
                        <span>Go to page</span>
                        <div className='goto-input-wrap'>
                            <input 
                                placeholder="page-number" 
                                className="goto-input" 
                                value={gotoPage}
                                onChange={handleGotoInputChange}
                                onKeyPress={handleGotoKeyPress}
                                type="text"
                                inputMode="numeric"
                                pattern="[0-9]*"
                            />
                            <button 
                                className='goto-submit'
                                onClick={handleGotoSubmit}
                                disabled={!gotoPage}
                            >
                                &gt;
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default MetaMediaList;