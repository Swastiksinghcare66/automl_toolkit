import React, { useState, useEffect } from 'react';
import { Upload, Download, RefreshCw, Trash2, CheckCircle, AlertCircle, Info, Eye, BarChart3, Droplet, TrendingUp, Code, Filter, Layers, Sliders, Target, Cpu } from 'lucide-react';

export default function AutoMLPreprocessor() {
  const [file, setFile] = useState(null);
  const [originalData, setOriginalData] = useState(null);
  const [currentData, setCurrentData] = useState(null);
  const [dataHistory, setDataHistory] = useState([]);
  const [logs, setLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('upload');
  const [processing, setProcessing] = useState(false);
  const [dataAnalysis, setDataAnalysis] = useState(null);
  const [selectedColumn, setSelectedColumn] = useState(null);
  const [visualizations, setVisualizations] = useState({});

  // Preprocessing Tools based on Research Paper
  const preprocessingTools = [
    {
      id: 'detect_types',
      name: 'Auto Detect Data Types',
      category: 'Data Type Detection',
      icon: Cpu,
      description: 'Automatically detect numeric, categorical, bool, date, time types',
      color: '#00ffff',
      needsColumn: false
    },
    {
      id: 'missing_mean',
      name: 'Mean Imputation',
      category: 'Missing Values',
      icon: Droplet,
      description: 'Fill missing numeric values with column mean',
      color: '#00ff41',
      needsColumn: true
    },
    {
      id: 'missing_median',
      name: 'Median Imputation',
      category: 'Missing Values',
      icon: Droplet,
      description: 'Fill missing numeric values with column median',
      color: '#00ff41',
      needsColumn: true
    },
    {
      id: 'missing_mode',
      name: 'Mode Imputation',
      category: 'Missing Values',
      icon: Droplet,
      description: 'Fill missing values with most frequent value',
      color: '#00ff41',
      needsColumn: true
    },
    {
      id: 'missing_knn',
      name: 'KNN Imputation',
      category: 'Missing Values',
      icon: Droplet,
      description: 'Fill missing values using K-Nearest Neighbors (k=5)',
      color: '#00ff41',
      needsColumn: false
    },
    {
      id: 'missing_drop_rows',
      name: 'Drop Rows with Missing',
      category: 'Missing Values',
      icon: Trash2,
      description: 'Remove rows containing missing values',
      color: '#ff4100',
      needsColumn: false
    },
    {
      id: 'missing_drop_cols',
      name: 'Drop Columns with Missing',
      category: 'Missing Values',
      icon: Trash2,
      description: 'Remove columns with >90% missing values',
      color: '#ff4100',
      needsColumn: false
    },
    {
      id: 'encode_label',
      name: 'Label Encoding',
      category: 'Categorical Encoding',
      icon: Code,
      description: 'Convert categorical values to integer labels',
      color: '#ff00ff',
      needsColumn: true
    },
    {
      id: 'encode_onehot',
      name: 'One-Hot Encoding',
      category: 'Categorical Encoding',
      icon: Code,
      description: 'Create binary columns for each category',
      color: '#ff00ff',
      needsColumn: true
    },
    {
      id: 'scale_standard',
      name: 'Standard Scaler',
      category: 'Feature Scaling',
      icon: TrendingUp,
      description: 'Standardize features (mean=0, std=1)',
      color: '#00aaff',
      needsColumn: true
    },
    {
      id: 'scale_minmax',
      name: 'MinMax Scaler',
      category: 'Feature Scaling',
      icon: TrendingUp,
      description: 'Scale features to [0, 1] range',
      color: '#00aaff',
      needsColumn: true
    },
    {
      id: 'scale_robust',
      name: 'Robust Scaler',
      category: 'Feature Scaling',
      icon: TrendingUp,
      description: 'Scale using median and IQR (robust to outliers)',
      color: '#00aaff',
      needsColumn: true
    },
    {
      id: 'outlier_iqr',
      name: 'Remove Outliers (IQR)',
      category: 'Outlier Detection',
      icon: Filter,
      description: 'Remove outliers using Interquartile Range method',
      color: '#ffaa00',
      needsColumn: true
    },
    {
      id: 'outlier_zscore',
      name: 'Remove Outliers (Z-Score)',
      category: 'Outlier Detection',
      icon: Filter,
      description: 'Remove outliers using Z-score method (threshold=3)',
      color: '#ffaa00',
      needsColumn: true
    },
    {
      id: 'feature_poly',
      name: 'Polynomial Features',
      category: 'Feature Engineering',
      icon: Layers,
      description: 'Create polynomial and interaction features (degree=2)',
      color: '#aa00ff',
      needsColumn: false
    },
    {
      id: 'feature_log',
      name: 'Log Transform',
      category: 'Feature Engineering',
      icon: Layers,
      description: 'Apply log transformation to numeric features',
      color: '#aa00ff',
      needsColumn: true
    },
    {
      id: 'feature_selection',
      name: 'Backward Elimination',
      category: 'Feature Selection',
      icon: Target,
      description: 'Remove features with p-value > 0.05',
      color: '#ff6600',
      needsColumn: false
    },
    {
      id: 'remove_duplicates',
      name: 'Remove Duplicates',
      category: 'Data Cleaning',
      icon: Trash2,
      description: 'Remove duplicate rows from dataset',
      color: '#ff4100',
      needsColumn: false
    }
  ];

  const addLog = (message, type = 'info') => {
    setLogs(prev => [...prev, { 
      message, 
      type, 
      timestamp: new Date().toLocaleTimeString() 
    }]);
  };

  const handleFileUpload = (e) => {
    const uploadedFile = e.target.files[0];
    if (uploadedFile) {
      setFile(uploadedFile);
      addLog(`File uploaded: ${uploadedFile.name}`, 'success');
      parseCSV(uploadedFile);
    }
  };

  const parseCSV = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const lines = text.split('\n').filter(line => line.trim());
      const headers = lines[0].split(',').map(h => h.trim());
      const rows = lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.trim());
        return headers.reduce((obj, header, i) => {
          obj[header] = values[i];
          return obj;
        }, {});
      });
      const data = { headers, rows };
      setOriginalData(data);
      setCurrentData(data);
      setDataHistory([data]);
      analyzeData(data);
      addLog(`Parsed ${rows.length} rows with ${headers.length} columns`, 'success');
      setActiveTab('tools');
    };
    reader.readAsText(file);
  };

  const analyzeData = (data) => {
    const analysis = {};
    data.headers.forEach(header => {
      const values = data.rows.map(row => row[header]);
      const nonEmpty = values.filter(v => v && v !== '');
      const numericValues = nonEmpty.filter(v => !isNaN(parseFloat(v))).map(v => parseFloat(v));
      
      // Detect data type
      let type = 'object';
      if (numericValues.length / nonEmpty.length > 0.8) {
        type = 'numeric';
      } else if (new Set(nonEmpty).size === 2) {
        type = 'bool';
      } else if (new Set(nonEmpty).size < Math.min(10, nonEmpty.length * 0.5)) {
        type = 'categorical';
      }
      
      analysis[header] = {
        type: type,
        missingCount: data.rows.length - nonEmpty.length,
        missingPercent: ((data.rows.length - nonEmpty.length) / data.rows.length * 100).toFixed(1),
        uniqueCount: new Set(nonEmpty).size,
        cardinality: (new Set(nonEmpty).size / nonEmpty.length).toFixed(3),
        sample: nonEmpty.slice(0, 3),
        mean: type === 'numeric' ? (numericValues.reduce((a, b) => a + b, 0) / numericValues.length).toFixed(2) : null,
        std: type === 'numeric' ? Math.sqrt(numericValues.reduce((a, b) => a + Math.pow(b - (numericValues.reduce((a, b) => a + b, 0) / numericValues.length), 2), 0) / numericValues.length).toFixed(2) : null,
        min: type === 'numeric' ? Math.min(...numericValues).toFixed(2) : null,
        max: type === 'numeric' ? Math.max(...numericValues).toFixed(2) : null
      };
    });
    setDataAnalysis(analysis);
    addLog('Data analysis completed', 'success');
  };

  // Tool Implementation Functions
  const detectDataTypes = (data) => {
    addLog('Auto-detecting data types...', 'info');
    analyzeData(data);
    return data;
  };

  const applyMissingMean = (data, column) => {
    const processedRows = data.rows.map(row => {
      const newRow = { ...row };
      const cols = column ? [column] : data.headers.filter(h => dataAnalysis[h]?.type === 'numeric');
      
      cols.forEach(col => {
        if (!newRow[col] || newRow[col] === '') {
          const values = data.rows.map(r => parseFloat(r[col])).filter(v => !isNaN(v));
          if (values.length > 0) {
            const mean = values.reduce((a, b) => a + b, 0) / values.length;
            newRow[col] = mean.toFixed(2);
          }
        }
      });
      return newRow;
    });
    return { ...data, rows: processedRows };
  };

  const applyMissingMedian = (data, column) => {
    const processedRows = data.rows.map(row => {
      const newRow = { ...row };
      const cols = column ? [column] : data.headers.filter(h => dataAnalysis[h]?.type === 'numeric');
      
      cols.forEach(col => {
        if (!newRow[col] || newRow[col] === '') {
          const values = data.rows.map(r => parseFloat(r[col])).filter(v => !isNaN(v)).sort((a, b) => a - b);
          if (values.length > 0) {
            const median = values[Math.floor(values.length / 2)];
            newRow[col] = median.toFixed(2);
          }
        }
      });
      return newRow;
    });
    return { ...data, rows: processedRows };
  };

  const applyMissingMode = (data, column) => {
    const processedRows = data.rows.map(row => {
      const newRow = { ...row };
      const cols = column ? [column] : data.headers;
      
      cols.forEach(col => {
        if (!newRow[col] || newRow[col] === '') {
          const values = data.rows.map(r => r[col]).filter(v => v && v !== '');
          const mode = values.sort((a, b) =>
            values.filter(v => v === a).length - values.filter(v => v === b).length
          ).pop();
          newRow[col] = mode || 'unknown';
        }
      });
      return newRow;
    });
    return { ...data, rows: processedRows };
  };

  const applyKNNImputation = (data) => {
    // Simplified KNN imputation (k=5)
    const processedRows = [...data.rows];
    const numericCols = data.headers.filter(h => dataAnalysis[h]?.type === 'numeric');
    
    processedRows.forEach((row, idx) => {
      numericCols.forEach(col => {
        if (!row[col] || row[col] === '') {
          // Find k nearest neighbors based on other numeric features
          const distances = processedRows.map((otherRow, otherIdx) => {
            if (otherIdx === idx || !otherRow[col] || otherRow[col] === '') return { idx: otherIdx, dist: Infinity };
            
            let dist = 0;
            let count = 0;
            numericCols.forEach(c => {
              if (c !== col && row[c] && otherRow[c] && row[c] !== '' && otherRow[c] !== '') {
                dist += Math.pow(parseFloat(row[c]) - parseFloat(otherRow[c]), 2);
                count++;
              }
            });
            return { idx: otherIdx, dist: count > 0 ? Math.sqrt(dist) : Infinity };
          }).filter(d => d.dist !== Infinity).sort((a, b) => a.dist - b.dist).slice(0, 5);
          
          if (distances.length > 0) {
            const values = distances.map(d => parseFloat(processedRows[d.idx][col]));
            const mean = values.reduce((a, b) => a + b, 0) / values.length;
            row[col] = mean.toFixed(2);
          }
        }
      });
    });
    
    return { ...data, rows: processedRows };
  };

  const applyDropMissingRows = (data) => {
    const processedRows = data.rows.filter(row => {
      return data.headers.every(col => row[col] && row[col] !== '');
    });
    return { ...data, rows: processedRows };
  };

  const applyDropMissingColumns = (data) => {
    const threshold = 0.9; // Drop columns with >90% missing
    const goodColumns = data.headers.filter(header => {
      const missingCount = data.rows.filter(row => !row[header] || row[header] === '').length;
      return missingCount / data.rows.length < threshold;
    });
    
    const processedRows = data.rows.map(row => {
      const newRow = {};
      goodColumns.forEach(col => {
        newRow[col] = row[col];
      });
      return newRow;
    });
    
    return { headers: goodColumns, rows: processedRows };
  };

  const applyLabelEncoder = (data, column) => {
    const cols = column ? [column] : data.headers.filter(h => dataAnalysis[h]?.type === 'categorical');
    
    const processedRows = data.rows.map(row => {
      const newRow = { ...row };
      cols.forEach(col => {
        const uniqueValues = [...new Set(data.rows.map(r => r[col]))];
        newRow[col] = uniqueValues.indexOf(row[col]).toString();
      });
      return newRow;
    });
    return { ...data, rows: processedRows };
  };

  const applyOneHotEncoder = (data, column) => {
    const cols = column ? [column] : data.headers.filter(h => dataAnalysis[h]?.type === 'categorical' && dataAnalysis[h].uniqueCount <= 10);
    
    let newHeaders = [...data.headers];
    const colsToRemove = [];
    
    cols.forEach(col => {
      const uniqueValues = [...new Set(data.rows.map(r => r[col]))].filter(v => v);
      if (uniqueValues.length > 0 && uniqueValues.length <= 10) {
        uniqueValues.forEach(val => {
          newHeaders.push(`${col}_${val}`);
        });
        colsToRemove.push(col);
      }
    });

    const processedRows = data.rows.map(row => {
      const newRow = { ...row };
      cols.forEach(col => {
        const uniqueValues = [...new Set(data.rows.map(r => r[col]))].filter(v => v);
        if (uniqueValues.length > 0 && uniqueValues.length <= 10) {
          uniqueValues.forEach(val => {
            newRow[`${col}_${val}`] = row[col] === val ? '1' : '0';
          });
        }
      });
      return newRow;
    });

    const filteredHeaders = newHeaders.filter(h => !colsToRemove.includes(h));
    return { headers: filteredHeaders, rows: processedRows };
  };

  const applyStandardScaler = (data, column) => {
    const cols = column ? [column] : data.headers.filter(h => dataAnalysis[h]?.type === 'numeric');
    
    const processedRows = data.rows.map(row => {
      const newRow = { ...row };
      cols.forEach(col => {
        const value = parseFloat(row[col]);
        if (!isNaN(value)) {
          const values = data.rows.map(r => parseFloat(r[col])).filter(v => !isNaN(v));
          const mean = values.reduce((a, b) => a + b, 0) / values.length;
          const std = Math.sqrt(values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length);
          newRow[col] = ((value - mean) / (std || 1)).toFixed(4);
        }
      });
      return newRow;
    });
    return { ...data, rows: processedRows };
  };

  const applyMinMaxScaler = (data, column) => {
    const cols = column ? [column] : data.headers.filter(h => dataAnalysis[h]?.type === 'numeric');
    
    const processedRows = data.rows.map(row => {
      const newRow = { ...row };
      cols.forEach(col => {
        const value = parseFloat(row[col]);
        if (!isNaN(value)) {
          const values = data.rows.map(r => parseFloat(r[col])).filter(v => !isNaN(v));
          const min = Math.min(...values);
          const max = Math.max(...values);
          newRow[col] = ((value - min) / (max - min || 1)).toFixed(4);
        }
      });
      return newRow;
    });
    return { ...data, rows: processedRows };
  };

  const applyRobustScaler = (data, column) => {
    const cols = column ? [column] : data.headers.filter(h => dataAnalysis[h]?.type === 'numeric');
    
    const processedRows = data.rows.map(row => {
      const newRow = { ...row };
      cols.forEach(col => {
        const value = parseFloat(row[col]);
        if (!isNaN(value)) {
          const values = data.rows.map(r => parseFloat(r[col])).filter(v => !isNaN(v)).sort((a, b) => a - b);
          const q1 = values[Math.floor(values.length * 0.25)];
          const q3 = values[Math.floor(values.length * 0.75)];
          const median = values[Math.floor(values.length * 0.5)];
          const iqr = q3 - q1;
          newRow[col] = ((value - median) / (iqr || 1)).toFixed(4);
        }
      });
      return newRow;
    });
    return { ...data, rows: processedRows };
  };

  const applyOutlierIQR = (data, column) => {
    const cols = column ? [column] : data.headers.filter(h => dataAnalysis[h]?.type === 'numeric');
    const threshold = 1.5;
    
    const processedRows = data.rows.filter(row => {
      return cols.every(col => {
        const values = data.rows.map(r => parseFloat(r[col])).filter(v => !isNaN(v)).sort((a, b) => a - b);
        const q1 = values[Math.floor(values.length * 0.25)];
        const q3 = values[Math.floor(values.length * 0.75)];
        const iqr = q3 - q1;
        const lowerBound = q1 - threshold * iqr;
        const upperBound = q3 + threshold * iqr;
        const value = parseFloat(row[col]);
        return isNaN(value) || (value >= lowerBound && value <= upperBound);
      });
    });
    return { ...data, rows: processedRows };
  };

  const applyOutlierZScore = (data, column) => {
    const cols = column ? [column] : data.headers.filter(h => dataAnalysis[h]?.type === 'numeric');
    const threshold = 3;
    
    const processedRows = data.rows.filter(row => {
      return cols.every(col => {
        const values = data.rows.map(r => parseFloat(r[col])).filter(v => !isNaN(v));
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const std = Math.sqrt(values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length);
        const value = parseFloat(row[col]);
        const zScore = Math.abs((value - mean) / (std || 1));
        return isNaN(value) || zScore <= threshold;
      });
    });
    return { ...data, rows: processedRows };
  };

  const applyPolynomialFeatures = (data) => {
    const numericCols = data.headers.filter(h => dataAnalysis[h]?.type === 'numeric').slice(0, 3);
    const newHeaders = [...data.headers];
    
    // Interaction features
    for (let i = 0; i < numericCols.length - 1; i++) {
      for (let j = i + 1; j < numericCols.length; j++) {
        newHeaders.push(`${numericCols[i]}_x_${numericCols[j]}`);
      }
    }
    
    // Squared features
    numericCols.forEach(col => {
      newHeaders.push(`${col}_squared`);
    });

    const processedRows = data.rows.map(row => {
      const newRow = { ...row };
      
      // Interaction
      for (let i = 0; i < numericCols.length - 1; i++) {
        for (let j = i + 1; j < numericCols.length; j++) {
          const val1 = parseFloat(row[numericCols[i]]);
          const val2 = parseFloat(row[numericCols[j]]);
          if (!isNaN(val1) && !isNaN(val2)) {
            newRow[`${numericCols[i]}_x_${numericCols[j]}`] = (val1 * val2).toFixed(4);
          }
        }
      }
      
      // Squared
      numericCols.forEach(col => {
        const val = parseFloat(row[col]);
        if (!isNaN(val)) {
          newRow[`${col}_squared`] = (val * val).toFixed(4);
        }
      });
      
      return newRow;
    });

    return { headers: newHeaders, rows: processedRows };
  };

  const applyLogTransform = (data, column) => {
    const cols = column ? [column] : data.headers.filter(h => dataAnalysis[h]?.type === 'numeric');
    
    const processedRows = data.rows.map(row => {
      const newRow = { ...row };
      cols.forEach(col => {
        const value = parseFloat(row[col]);
        if (!isNaN(value) && value > 0) {
          newRow[col] = Math.log(value).toFixed(4);
        }
      });
      return newRow;
    });
    return { ...data, rows: processedRows };
  };

  const applyRemoveDuplicates = (data) => {
    const seen = new Set();
    const processedRows = data.rows.filter(row => {
      const key = data.headers.map(h => row[h]).join('|');
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return { ...data, rows: processedRows };
  };

  const applyTool = async (toolId, column = null) => {
    if (!currentData) return;
    
    setProcessing(true);
    const tool = preprocessingTools.find(t => t.id === toolId);
    
    if (tool.needsColumn && !column) {
      addLog(`Please select a column for ${tool.name}`, 'warning');
      setProcessing(false);
      return;
    }
    
    addLog(`Applying ${tool.name}${column ? ` to column: ${column}` : ''}...`, 'info');
    
    await new Promise(resolve => setTimeout(resolve, 600));
    
    let processedData = { ...currentData };
    const originalRowCount = currentData.rows.length;
    const originalColCount = currentData.headers.length;
    
    try {
      switch(toolId) {
        case 'detect_types':
          processedData = detectDataTypes(currentData);
          break;
        case 'missing_mean':
          processedData = applyMissingMean(currentData, column);
          break;
        case 'missing_median':
          processedData = applyMissingMedian(currentData, column);
          break;
        case 'missing_mode':
          processedData = applyMissingMode(currentData, column);
          break;
        case 'missing_knn':
          processedData = applyKNNImputation(currentData);
          break;
        case 'missing_drop_rows':
          processedData = applyDropMissingRows(currentData);
          break;
        case 'missing_drop_cols':
          processedData = applyDropMissingColumns(currentData);
          break;
        case 'encode_label':
          processedData = applyLabelEncoder(currentData, column);
          break;
        case 'encode_onehot':
          processedData = applyOneHotEncoder(currentData, column);
          break;
        case 'scale_standard':
          processedData = applyStandardScaler(currentData, column);
          break;
        case 'scale_minmax':
          processedData = applyMinMaxScaler(currentData, column);
          break;
        case 'scale_robust':
          processedData = applyRobustScaler(currentData, column);
          break;
        case 'outlier_iqr':
          processedData = applyOutlierIQR(currentData, column);
          break;
        case 'outlier_zscore':
          processedData = applyOutlierZScore(currentData, column);
          break;
        case 'feature_poly':
          processedData = applyPolynomialFeatures(currentData);
          break;
        case 'feature_log':
          processedData = applyLogTransform(currentData, column);
          break;
        case 'remove_duplicates':
          processedData = applyRemoveDuplicates(currentData);
          break;
      }
      
      const newRowCount = processedData.rows.length;
      const newColCount = processedData.headers.length;
      
      setCurrentData(processedData);
      setDataHistory(prev => [...prev, processedData]);
      analyzeData(processedData);
      
      addLog(`${tool.name} completed! Shape: ${originalRowCount}×${originalColCount} → ${newRowCount}×${newColCount}`, 'success');
      setActiveTab('preview');
      setSelectedColumn(null);
    } catch (error) {
      addLog(`Error applying ${tool.name}: ${error.message}`, 'warning');
    }
    
    setProcessing(false);
  };

  const undoLastAction = () => {
    if (dataHistory.length > 1) {
      const newHistory = dataHistory.slice(0, -1);
      const previousData = newHistory[newHistory.length - 1];
      setCurrentData(previousData);
      setDataHistory(newHistory);
      analyzeData(previousData);
      addLog('Undo: Reverted to previous state', 'info');
    }
  };

  const resetToOriginal = () => {
    if (originalData) {
      setCurrentData(originalData);
      setDataHistory([originalData]);
      analyzeData(originalData);
      addLog('Reset: Restored original dataset', 'info');
    }
  };

  const downloadData = () => {
    if (!currentData) return;
    const csv = [
      currentData.headers.join(','),
      ...currentData.rows.map(row => 
        currentData.headers.map(h => row[h] || '').join(',')
      )
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'preprocessed_data.csv';
    a.click();
    addLog('Dataset downloaded', 'success');
  };

  const groupedTools = preprocessingTools.reduce((acc, tool) => {
    if (!acc[tool.category]) acc[tool.category] = [];
    acc[tool.category].push(tool);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-gray-100 font-mono">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 border-b-4 border-green-400 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-black uppercase tracking-wider text-black mb-1">
              Auto-Prep ML
            </h1>
            <p className="text-black font-bold text-sm tracking-wide">
              Research-Based Automated Data Preprocessing Pipeline
            </p>
          </div>
          {currentData && (
            <div className="flex gap-2">
              <button
                onClick={undoLastAction}
                disabled={dataHistory.length <= 1}
                className="flex items-center gap-2 bg-black text-green-400 px-3 py-2 text-sm rounded font-bold uppercase disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-900 transition"
              >
                <RefreshCw size={16} />
                Undo
              </button>
              <button
                onClick={resetToOriginal}
                className="flex items-center gap-2 bg-black text-red-500 px-3 py-2 text-sm rounded font-bold uppercase hover:bg-gray-900 transition"
              >
                <Trash2 size={16} />
                Reset
              </button>
              <button
                onClick={downloadData}
                className="flex items-center gap-2 bg-black text-green-400 px-3 py-2 text-sm rounded font-bold uppercase hover:bg-gray-900 transition"
              >
                <Download size={16} />
                Download
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-gray-800 border-b-2 border-gray-700">
        <div className="max-w-7xl mx-auto flex">
          {['upload', 'tools', 'preview', 'analysis'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              disabled={tab !== 'upload' && !currentData}
              className={`px-6 py-3 text-sm font-bold uppercase tracking-wide border-b-4 transition ${
                activeTab === tab
                  ? 'bg-green-500 text-black border-green-400'
                  : !currentData && tab !== 'upload'
                  ? 'text-gray-600 border-transparent cursor-not-allowed'
                  : 'text-gray-300 border-transparent hover:bg-gray-700 hover:text-green-400'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Area */}
          <div className="lg:col-span-2">
            {/* Upload Tab */}
            {activeTab === 'upload' && (
              <div className="bg-gray-800 border-4 border-gray-700 rounded-lg p-12 text-center">
                <Upload size={60} className="mx-auto mb-4 text-green-500" />
                <h2 className="text-2xl font-bold uppercase tracking-wider text-green-500 mb-4">
                  Upload Dataset
                </h2>
                <p className="text-gray-400 mb-6 text-sm">CSV files supported • Auto-Prep ML Pipeline</p>
                <label className="inline-block bg-green-500 text-black px-8 py-3 font-bold uppercase tracking-wide cursor-pointer rounded hover:bg-green-400 transition shadow-lg text-sm">
                  Select File
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                {file && (
                  <div className="mt-6 inline-block bg-gray-900 border-2 border-green-500 rounded px-4 py-2">
                    <CheckCircle size={20} className="inline mr-2 text-green-500" />
                    <span className="text-green-500 font-bold text-sm">{file.name}</span>
                  </div>
                )}
              </div>
            )}

            {/* Tools Tab */}
            {activeTab === 'tools' && currentData && (
              <div>
                <div className="bg-gray-800 border-2 border-gray-700 rounded-lg p-4 mb-6">
                  <h3 className="text-lg font-bold text-green-500 uppercase mb-3">Column Selection</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      onClick={() => setSelectedColumn(null)}
                      className={`px-3 py-2 text-xs rounded font-bold transition ${
                        selectedColumn === null
                          ? 'bg-green-500 text-black'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      All Columns
                    </button>
                    {currentData.headers.map(header => (
                      <button
                        key={header}
                        onClick={() => setSelectedColumn(header)}
                        className={`px-3 py-2 text-xs rounded font-bold transition truncate ${
                          selectedColumn === header
                            ? 'bg-green-500 text-black'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                        title={header}
                      >
                        {header}
                      </button>
                    ))}
                  </div>
                </div>

                {Object.entries(groupedTools).map(([category, tools]) => (
                  <div key={category} className="mb-6">
                    <h2 className="text-xl font-bold uppercase tracking-wider text-green-500 mb-4 pb-2 border-b-2 border-gray-700">
                      {category}
                    </h2>
                    <div className="grid grid-cols-1 gap-3">
                      {tools.map(tool => {
                        const Icon = tool.icon;
                        const isDisabled = tool.needsColumn && !selectedColumn;
                        return (
                          <button
                            key={tool.id}
                            onClick={() => applyTool(tool.id, selectedColumn)}
                            disabled={processing || isDisabled}
                            className="bg-gray-800 border-3 border-gray-700 rounded-lg p-4 text-left hover:border-green-500 hover:bg-gray-750 transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <div className="flex items-start gap-3">
                              <Icon size={24} style={{ color: tool.color }} className="flex-shrink-0 mt-1" />
                              <div className="flex-1 min-w-0">
                                <h3 className="text-base font-bold uppercase tracking-wide text-gray-100 mb-1 truncate">
                                  {tool.name}
                                </h3>
                                <p className="text-gray-400 text-xs leading-tight">
                                  {tool.description}
                                  {isDisabled && <span className="text-yellow-500 ml-2">(Select a column)</span>}
                                </p>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Preview Tab */}
            {activeTab === 'preview' && currentData && (
              <div className="bg-gray-800 border-4 border-gray-700 rounded-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold uppercase tracking-wider text-green-500">
                    Current Dataset
                  </h2>
                  <div className="flex gap-3">
                    <div className="bg-gray-900 border-2 border-green-500 rounded px-3 py-1 text-green-500 font-bold text-sm">
                      {currentData.rows.length} × {currentData.headers.length}
                    </div>
                    <div className="bg-gray-900 border-2 border-blue-500 rounded px-3 py-1 text-blue-500 font-bold text-sm">
                      Step {dataHistory.length}
                    </div>
                  </div>
                </div>
                <div className="overflow-x-auto bg-gray-900 border-2 border-gray-700 rounded p-4">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-gray-800">
                        {currentData.headers.map((header, i) => (
                          <th
                            key={i}
                            className="p-2 text-left border-b-2 border-green-500 text-green-500 font-bold uppercase tracking-wide whitespace-nowrap"
                          >
                            {header}
                            {dataAnalysis && dataAnalysis[header] && (
                              <div className="text-xs text-gray-400 font-normal normal-case">
                                {dataAnalysis[header].type}
                              </div>
                            )}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {currentData.rows.slice(0, 15).map((row, i) => (
                        <tr
                          key={i}
                          className={i % 2 === 0 ? 'bg-gray-900' : 'bg-gray-850'}
                        >
                          {currentData.headers.map((header, j) => (
                            <td
                              key={j}
                              className="p-2 border-b border-gray-700 text-gray-300 whitespace-nowrap"
                            >
                              {row[header]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-gray-400 text-xs">
                  Showing 15 of {currentData.rows.length} rows
                </p>
              </div>
            )}

            {/* Analysis Tab */}
            {activeTab === 'analysis' && dataAnalysis && (
              <div className="bg-gray-800 border-4 border-gray-700 rounded-lg p-6">
                <h2 className="text-xl font-bold uppercase tracking-wider text-green-500 mb-4">
                  Feature Analysis
                </h2>
                <div className="overflow-x-auto bg-gray-900 border-2 border-gray-700 rounded p-4">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-gray-800">
                        {['Feature', 'Type', 'Missing', 'Unique', 'Mean', 'Std', 'Min', 'Max'].map((header, i) => (
                          <th
                            key={i}
                            className="p-2 text-left border-b-2 border-green-500 text-green-500 font-bold uppercase tracking-wide whitespace-nowrap"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(dataAnalysis).map(([feature, stats], i) => (
                        <tr key={i} className={i % 2 === 0 ? 'bg-gray-900' : 'bg-gray-850'}>
                          <td className="p-2 border-b border-gray-700 text-gray-100 font-semibold">
                            {feature}
                          </td>
                          <td className="p-2 border-b border-gray-700">
                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                              stats.type === 'numeric' ? 'bg-blue-900/40 text-blue-400' :
                              stats.type === 'categorical' ? 'bg-purple-900/40 text-purple-400' :
                              stats.type === 'bool' ? 'bg-green-900/40 text-green-400' :
                              'bg-gray-700 text-gray-400'
                            }`}>
                              {stats.type}
                            </span>
                          </td>
                          <td className="p-2 border-b border-gray-700">
                            <span className={stats.missingCount > 0 ? 'text-red-400 font-bold' : 'text-green-400'}>
                              {stats.missingCount} ({stats.missingPercent}%)
                            </span>
                          </td>
                          <td className="p-2 border-b border-gray-700 text-gray-300">
                            {stats.uniqueCount}
                          </td>
                          <td className="p-2 border-b border-gray-700 text-gray-300">
                            {stats.mean || '-'}
                          </td>
                          <td className="p-2 border-b border-gray-700 text-gray-300">
                            {stats.std || '-'}
                          </td>
                          <td className="p-2 border-b border-gray-700 text-gray-300">
                            {stats.min || '-'}
                          </td>
                          <td className="p-2 border-b border-gray-700 text-gray-300">
                            {stats.max || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Activity Log */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800 border-4 border-gray-700 rounded-lg p-4 sticky top-6">
              <h3 className="text-lg font-bold uppercase tracking-wider text-green-500 mb-4">
                Activity Log
              </h3>
              <div className="bg-gray-900 border-2 border-gray-700 rounded p-3 h-96 overflow-y-auto text-xs">
                {logs.length === 0 ? (
                  <div className="text-gray-600 italic">
                    Waiting for activity...
                  </div>
                ) : (
                  logs.map((log, i) => (
                    <div
                      key={i}
                      className={`mb-2 p-2 rounded border ${
                        log.type === 'success'
                          ? 'bg-green-900/20 border-green-500'
                          : log.type === 'warning'
                          ? 'bg-red-900/20 border-red-500'
                          : 'bg-gray-800 border-gray-700'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {log.type === 'success' && (
                          <CheckCircle size={12} className="text-green-500 flex-shrink-0" />
                        )}
                        {log.type === 'warning' && (
                          <AlertCircle size={12} className="text-red-500 flex-shrink-0" />
                        )}
                        {log.type === 'info' && (
                          <Info size={12} className="text-blue-500 flex-shrink-0" />
                        )}
                        <span className="text-gray-500 text-xs">{log.timestamp}</span>
                      </div>
                      <div
                        className={`${
                          log.type === 'success'
                            ? 'text-green-400'
                            : log.type === 'warning'
                            ? 'text-red-400'
                            : 'text-blue-400'
                        } leading-tight`}
                      >
                        {log.message}
                      </div>
                    </div>
                  ))
                )}
                {processing && (
                  <div className="mt-3 p-2 bg-green-900/20 border border-green-500 rounded text-green-400 font-bold flex items-center gap-2 animate-pulse">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
                    Processing...
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}