import type { TableProps } from "antd";
import { Table } from "antd";
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from "../../constants/table";

function AppTable<T extends object>(props: TableProps<T>) {
  return (
    <Table<T>
      {...props}
      pagination={
        props.pagination === false
          ? false
          : {
            defaultPageSize: DEFAULT_PAGE_SIZE,
            pageSizeOptions: PAGE_SIZE_OPTIONS,
            showSizeChanger: true,
            ...(
              typeof props.pagination === "object"
                ? props.pagination
                : {}
            ),
          }
      }
    />
  );
}

export default AppTable;
