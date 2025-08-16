import LightningDatatable from 'lightning/datatable';
import picklist from './picklist.html';

export default class LibDatatable extends LightningDatatable {

    static customTypes = {
        picklist: {
            template: picklist,
            standardCellLayout: false,
            typeAttributes: ['name', 'label', 'placeholder', 'options', 'readOnly', 'recordId', 'selected', 'numberOfRecordsSelected', 'variant']
        }
    }
}