import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { publicationService } from '../services/publicationService';
import { Search, Filter } from 'lucide-react';

const Marketplace = () => {
  const [publications, setPublications] = useState([]);
  const [filteredPublications, setFilteredPublications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');

  useEffect(() => {
    loadPublications();
  }, []);

  useEffect(() => {
    filterPublications();
  }, [searchTerm, selectedType, publications]);

    const loadPublications = async () => {
    try {
        const data = await publicationService.getAllPublications();
        const publicationsList = data.content || []; // 👈 Extrae solo el array
        setPublications(publicationsList);
        setFilteredPublications(publicationsList);
    } catch (error) {
        console.error('Error loading publications:', error);
    } finally {
        setLoading(false);
    }
    };

  const filterPublications = () => {
    let filtered = publications;

    if (searchTerm) {
      filtered = filtered.filter(pub =>
        pub.productName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedType !== 'ALL') {
      filtered = filtered.filter(pub => pub.publicationType === selectedType);
    }

    setFilteredPublications(filtered);
  };

  const getFinalPrice = (price, discount) => {
    return price * (1 - discount / 100);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-800"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Marketplace</h1>
          <p className="text-gray-600 mt-1">Descubre arte único de artistas talentosos</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar obras..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-800 focus:border-transparent"
            />
          </div>

          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-800 focus:border-transparent appearance-none bg-white"
            >
              <option value="ALL">Todos</option>
              <option value="ORIGINAL">Original</option>
              <option value="PRINT">Impresión</option>
              <option value="DIGITAL">Digital</option>
            </select>
          </div>
        </div>
      </div>

      {filteredPublications.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">No se encontraron obras</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredPublications.map((publication) => (
            <Link
              key={publication.publicationId}
              to={`/artwork/${publication.publicationId}`}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition group"
            >
              <div className="aspect-square bg-gray-200 overflow-hidden">
                <div className="w-full h-full flex items-center justify-center text-gray-400 group-hover:scale-105 transition">
                  <span className="text-sm">Imagen no disponible</span>
                </div>
              </div>

              <div className="p-4">
                <h3 className="font-semibold text-lg text-gray-800 truncate">
                  {publication.productName}
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  {publication.publicationType}
                </p>

                <div className="mt-3 flex items-center justify-between">
                  <div>
                    {publication.discount > 0 ? (
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-gray-800">
                          ${getFinalPrice(publication.price, publication.discount).toFixed(2)}
                        </span>
                        <span className="text-sm text-gray-400 line-through">
                          ${publication.price.toFixed(2)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-lg font-bold text-gray-800">
                        ${publication.price.toFixed(2)}
                      </span>
                    )}
                  </div>

                  {publication.discount > 0 && (
                    <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                      -{publication.discount}%
                    </span>
                  )}
                </div>

                {!publication.state && (
                  <div className="mt-2 bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded text-center">
                    No disponible
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Marketplace;
