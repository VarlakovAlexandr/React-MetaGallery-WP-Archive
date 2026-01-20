import React, { useState, useEffect } from 'react';

function MetaMediaCard({ post, onMediaRemove }){
    const { id, image, type_media, video_placeholder, video, width, height, filesize } = post;

    const [openRemove, setOpenRemove] = useState(false);
    const [removing, setRemoving] = useState(false);
    const [showMedia, setShowMedia] = useState(false);

    // Функция для получения nonce 
    const getNonce = () => {        
        if (window.metaMediaSettings?.nonce) {
            return window.metaMediaSettings.nonce;
        }
        
        if (window.ajax_nonce) {
            return window.ajax_nonce;
        }
        console.warn('Nonce не найден. Нужно настроить ');
        return '';
    };

    const handleRemoveConfirm = async () => {
        setRemoving(true);
        try {
            // Создаем FormData для AJAX запроса
            const formData = new FormData();
            formData.append('action', 'delete_metamedia');
            formData.append('media_id', id);
            formData.append('nonce', getNonce());

            const response = await fetch('/wp-admin/admin-ajax.php', {
                method: 'POST',
                body: formData,
                credentials: 'same-origin' // Для передачи куков аутентификации
            });

            const result = await response.json();

            if (result.success) {
                console.log('Медиа успешно удалено');
                // Вызываем callback для обновления списка в родительском компоненте
                if (onMediaRemove) {
                    onMediaRemove(id);
                }
            } else {
                console.error('Ошибка при удалении медиа:', result.data);
                
                alert('Ошибка при удалении: ' + (result.data || 'Неизвестная ошибка'));
            }
        } catch (error) {
            console.error('Сетевая ошибка:', error);
            alert('Сетевая ошибка: ' + error.message);
        } finally {
            setRemoving(false);
            setOpenRemove(false);
        }
    };

    return(
        <>
            <div className="metagallery-item">
                <div className="metagallery-item__img">                
                    <img src={ (type_media == 'Video') ? video_placeholder  :  image } alt="" />

                    { 
                        type_media === 'Video' ? (
                            <div className="metagallery-item__mediatype-tag video">Video</div>
                            ) : (
                                <div className="metagallery-item__mediatype-tag picture">Picture</div>
                            )
                    }
                    
                </div>
                
                <div className="metagallery-item__controls-panel">
                    <div className="metagallery-item__statistic-data">
                        <ul>
                            <li>File size: { (filesize / 1000000).toFixed(2) }MB</li>
                            <li>Width: {width}px</li>
                            <li>Height: {height}px</li>
                        </ul>
                        <ul>
                            <li>Hints count: 2</li>
                        </ul>
                    </div>
                    <div className="metagallery-item__controls-block">
                        <div>
                            <button 
                                className="metagallery-item__view"
                                onClick={()=>{ setShowMedia(true) }}
                            >
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M13.0006 12.9996L10.1074 10.1064" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M6.33303 11.6661C9.27838 11.6661 11.6661 9.27838 11.6661 6.33303C11.6661 3.38768 9.27838 1 6.33303 1C3.38768 1 1 3.38768 1 6.33303C1 9.27838 3.38768 11.6661 6.33303 11.6661Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                                <span>View</span>
                            </button>
                            <a className="metagallery-item__edit" href={'https://grygorian.com/wp-admin/post.php?post='+ id +'&action=edit'}>
                                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M11.805 2.69463C12.065 2.43466 12.065 2.00139 11.805 1.75476L10.2452 0.194973C9.99861 -0.064991 9.56534 -0.064991 9.30537 0.194973L8.07888 1.4148L10.5785 3.91446M0 9.50035V12H2.49965L9.87196 4.62103L7.37231 2.12137L0 9.50035Z" fill="white"/>
                                </svg>
                                <span>Edit</span>
                            </a>
                        </div>
                        <div>
                            <button 
                                className="metagallery-item__remove"
                                onClick={() => setOpenRemove(true)}
                                disabled={removing}
                            >
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12.2377 2.625H9.1875V1.3125C9.1875 1.19647 9.14141 1.08519 9.05936 1.00314C8.97731 0.921094 8.86603 0.875 8.75 0.875H5.25C5.13397 0.875 5.02269 0.921094 4.94064 1.00314C4.85859 1.08519 4.8125 1.19647 4.8125 1.3125V2.625H1.7623L1.75 3.71875H2.65234L3.20168 12.3047C3.21558 12.5267 3.31354 12.7351 3.47562 12.8875C3.63771 13.0399 3.85175 13.1248 4.07422 13.125H9.92578C10.1481 13.125 10.3621 13.0403 10.5243 12.8882C10.6864 12.7361 10.7846 12.5279 10.7989 12.3061L11.3477 3.71875H12.25L12.2377 2.625ZM4.8125 11.375L4.56641 4.375H5.46875L5.71484 11.375H4.8125ZM7.4375 11.375H6.5625V4.375H7.4375V11.375ZM8.09375 2.625H5.90625V1.85938C5.90625 1.83037 5.91777 1.80255 5.93828 1.78204C5.9588 1.76152 5.98662 1.75 6.01562 1.75H7.98438C8.01338 1.75 8.0412 1.76152 8.06172 1.78204C8.08223 1.80255 8.09375 1.83037 8.09375 1.85938V2.625ZM9.1875 11.375H8.28516L8.53125 4.375H9.43359L9.1875 11.375Z" fill="white"/>
                                </svg>
                                <span>{removing ? 'Removing...' : 'Remove'}</span>
                            </button>
                        </div>
                    </div>
                </div>

                {openRemove && (
                    <div className="metagallery-item__remove-block active">
                        <p className="metagallery-item__remove-title">Delete this file?</p>
                        <div>
                            <button 
                                className="metagallery-item__remove"
                                onClick={handleRemoveConfirm}
                                disabled={removing}
                            >
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12.2377 2.625H9.1875V1.3125C9.1875 1.19647 9.14141 1.08519 9.05936 1.00314C8.97731 0.921094 8.86603 0.875 8.75 0.875H5.25C5.13397 0.875 5.02269 0.921094 4.94064 1.00314C4.85859 1.08519 4.8125 1.19647 4.8125 1.3125V2.625H1.7623L1.75 3.71875H2.65234L3.20168 12.3047C3.21558 12.5267 3.31354 12.7351 3.47562 12.8875C3.63771 13.0399 3.85175 13.1248 4.07422 13.125H9.92578C10.1481 13.125 10.3621 13.0403 10.5243 12.8882C10.6864 12.7361 10.7846 12.5279 10.7989 12.3061L11.3477 3.71875H12.25L12.2377 2.625ZM4.8125 11.375L4.56641 4.375H5.46875L5.71484 11.375H4.8125ZM7.4375 11.375H6.5625V4.375H7.4375V11.375ZM8.09375 2.625H5.90625V1.85938C5.90625 1.83037 5.91777 1.80255 5.93828 1.78204C5.9588 1.76152 5.98662 1.75 6.01562 1.75H7.98438C8.01338 1.75 8.0412 1.76152 8.06172 1.78204C8.08223 1.80255 8.09375 1.83037 8.09375 1.85938V2.625ZM9.1875 11.375H8.28516L8.53125 4.375H9.43359L9.1875 11.375Z" fill="white"/>
                                </svg>
                                <span>{removing ? 'Removing...' : 'Yes'}</span>
                            </button>

                            <button 
                                className="metagallery-item__edit"
                                onClick={() => setOpenRemove(false)}
                                disabled={removing}
                            >
                                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" clipRule="evenodd" d="M0.146227 0.146227C0.239977 0.0525929 0.36706 0 0.49956 0C0.63206 0 0.759143 0.0525929 0.852894 0.146227L8.85289 8.14623C8.90202 8.192 8.94142 8.2472 8.96875 8.30853C8.99608 8.36987 9.01077 8.43608 9.01195 8.50321C9.01314 8.57035 9.00079 8.63703 8.97564 8.69929C8.95049 8.76155 8.91306 8.81811 8.86559 8.86559C8.81811 8.91306 8.76155 8.95049 8.69929 8.97564C8.63703 9.00079 8.57035 9.01314 8.50321 9.01195C8.43608 9.01077 8.36987 8.99608 8.30853 8.96875C8.2472 8.94142 8.192 8.90202 8.14623 8.85289L0.146227 0.852894C0.0525929 0.759143 0 0.63206 0 0.49956C0 0.36706 0.0525929 0.239977 0.146227 0.146227Z" fill="white"/>
                                    <path fillRule="evenodd" clipRule="evenodd" d="M8.85258 0.146227C8.94621 0.239977 8.99881 0.36706 8.99881 0.49956C8.99881 0.63206 8.94621 0.759143 8.85258 0.852894L0.85258 8.85289C0.757797 8.94121 0.632432 8.9893 0.502898 8.98701C0.373364 8.98472 0.249774 8.93225 0.158165 8.84064C0.0665566 8.74903 0.0140821 8.62544 0.0117966 8.49591C0.00951117 8.36637 0.0575931 8.24101 0.145913 8.14623L8.14591 0.146227C8.23966 0.0525929 8.36675 0 8.49925 0C8.63175 0 8.75883 0.0525929 8.85258 0.146227Z" fill="white"/>
                                </svg>
                                <span>No</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {
                showMedia && (
                    <div className='metagallery-show'>
                        <div 
                            className='metagallery-show__close'
                            onClick={()=>{ setShowMedia(false) }}
                        >
                            <span></span>
                            <span></span>
                        </div>
                        
                        {
                            (type_media == 'Video') ? 
                                <video src={video} muted loop playsInline controls autoPlay/> : 
                                <img src={image} alt="" />
                        }
                    </div>
                )
            }
        </>
    )
}

export default MetaMediaCard;