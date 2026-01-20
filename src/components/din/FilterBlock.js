import { updateParams } from "../../utils/urlHelpers";

function FilterBlock({ title, options, paramName, currentValue, onFilterChange }){
    const handleOptionClick = ( value ) => {
        const newParams = updateParams({ [paramName]: value });
        onFilterChange( newParams );
    }


    return (
        <div className="metagallery-filter-block">
            <p className="metagallery-filter-block__title">{title}:</p>
            <div className="metagallery-filter">
                { options.map( option => (
                    <button
                        key={option.value}
                        className={`metagallery-filter__filter-toggler ${
                            currentValue === option.value ? 'active' : ''
                        }`}
                        onClick={() => handleOptionClick(option.value)}
                    >

                    </button>
                ) ) }
            </div>
        </div>
    )
}



export default FilterBlock;