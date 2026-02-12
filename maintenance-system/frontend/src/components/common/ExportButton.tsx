import React from 'react';
import { Button } from '@mui/material';
import { Download } from '@mui/icons-material';
import * as XLSX from 'xlsx';

interface ExportButtonProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: any[];
    filename: string;
    label?: string;
    sheetName?: string;
}

const ExportButton: React.FC<ExportButtonProps> = ({ 
    data, 
    filename, 
    label = "تصدير إلى Excel", 
    sheetName = "Sheet1" 
}) => {
    
    const handleExport = () => {
        // Create a new workbook
        const wb = XLSX.utils.book_new();
        
        // Convert data to worksheet
        const ws = XLSX.utils.json_to_sheet(data);
        
        // Add worksheet to workbook
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
        
        // Generate Excel file and trigger download
        XLSX.writeFile(wb, `${filename}.xlsx`);
    };

    return (
        <Button 
            variant="outlined" 
            color="success" 
            startIcon={<Download />}
            onClick={handleExport}
            disabled={!data || data.length === 0}
        >
            {label}
        </Button>
    );
};

export default ExportButton;
